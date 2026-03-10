package queue

import (
	"encoding/json"
	"fmt"
	"sync"
	"time"

	"github.com/cog-rental/shared/events"
	"github.com/google/uuid"
)

// EventQueue is an in-memory event queue implementation
// In production, this would be replaced with RabbitMQ, Kafka, or AWS SQS
type EventQueue struct {
	subscribers map[events.EventType][]chan events.Event
	mu          sync.RWMutex
}

// NewEventQueue creates a new in-memory event queue
func NewEventQueue() *EventQueue {
	return &EventQueue{
		subscribers: make(map[events.EventType][]chan events.Event),
	}
}

// Publish publishes an event to all subscribers of that event type
func (q *EventQueue) Publish(eventType events.EventType, data interface{}) error {
	q.mu.RLock()
	subscribers, exists := q.subscribers[eventType]
	q.mu.RUnlock()

	if !exists || len(subscribers) == 0 {
		// No subscribers, but not an error
		fmt.Printf("No subscribers for event type: %s\n", eventType)
		return nil
	}

	// Convert data to map for generic Event structure
	dataBytes, err := json.Marshal(data)
	if err != nil {
		return fmt.Errorf("failed to marshal event data: %w", err)
	}

	var dataMap map[string]interface{}
	if err := json.Unmarshal(dataBytes, &dataMap); err != nil {
		return fmt.Errorf("failed to unmarshal event data: %w", err)
	}

	event := events.Event{
		ID:        uuid.New().String(),
		Type:      eventType,
		Timestamp: time.Now(),
		Data:      dataMap,
	}

	// Send event to all subscribers (non-blocking)
	for _, subscriber := range subscribers {
		go func(ch chan events.Event) {
			select {
			case ch <- event:
				fmt.Printf("Event published: %s (ID: %s)\n", eventType, event.ID)
			case <-time.After(5 * time.Second):
				fmt.Printf("Warning: Timeout publishing event %s to subscriber\n", eventType)
			}
		}(subscriber)
	}

	return nil
}

// Subscribe subscribes to events of a specific type
func (q *EventQueue) Subscribe(eventType events.EventType) <-chan events.Event {
	q.mu.Lock()
	defer q.mu.Unlock()

	ch := make(chan events.Event, 100) // Buffered channel
	q.subscribers[eventType] = append(q.subscribers[eventType], ch)

	fmt.Printf("New subscriber for event type: %s\n", eventType)
	return ch
}

// SubscribeMultiple subscribes to multiple event types
func (q *EventQueue) SubscribeMultiple(eventTypes []events.EventType) <-chan events.Event {
	ch := make(chan events.Event, 100)

	q.mu.Lock()
	defer q.mu.Unlock()

	for _, eventType := range eventTypes {
		q.subscribers[eventType] = append(q.subscribers[eventType], ch)
		fmt.Printf("Subscriber registered for event type: %s\n", eventType)
	}

	return ch
}

// Close closes all subscriber channels (for graceful shutdown)
func (q *EventQueue) Close() {
	q.mu.Lock()
	defer q.mu.Unlock()

	for eventType, channels := range q.subscribers {
		for _, ch := range channels {
			close(ch)
		}
		fmt.Printf("Closed all subscribers for event type: %s\n", eventType)
	}
}

// GetSubscriberCount returns the number of subscribers for an event type
func (q *EventQueue) GetSubscriberCount(eventType events.EventType) int {
	q.mu.RLock()
	defer q.mu.RUnlock()

	if subscribers, exists := q.subscribers[eventType]; exists {
		return len(subscribers)
	}
	return 0
}
