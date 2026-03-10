'use client';

import { useState, useEffect, useRef } from 'react';
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, isAfter, isBefore, startOfWeek, endOfWeek } from 'date-fns';

interface DateRangePickerProps {
  startDate: string;
  endDate: string;
  onStartDateChange: (date: string) => void;
  onEndDateChange: (date: string) => void;
  minDate?: Date;
}

export default function DateRangePicker({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  minDate = new Date(),
}: DateRangePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectingStart, setSelectingStart] = useState(true);
  const pickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getDaysInMonth = (date: Date) => {
    const start = startOfWeek(startOfMonth(date));
    const end = endOfWeek(endOfMonth(date));
    return eachDayOfInterval({ start, end });
  };

  const handleDateClick = (date: Date) => {
    // Allow selecting today and future dates
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const selectedDate = new Date(date);
    selectedDate.setHours(0, 0, 0, 0);
    
    if (isBefore(selectedDate, today)) return;

    const formattedDate = format(date, 'yyyy-MM-dd');
    
    if (selectingStart) {
      onStartDateChange(formattedDate);
      setSelectingStart(false);
    } else {
      // If selecting end date and it's before start, swap them
      if (startDate && isBefore(date, new Date(startDate))) {
        onEndDateChange(startDate);
        onStartDateChange(formattedDate);
      } else {
        onEndDateChange(formattedDate);
      }
      setSelectingStart(true);
    }
  };

  const handleDone = () => {
    setIsOpen(false);
    setSelectingStart(true);
  };

  const isDateInRange = (date: Date) => {
    if (!startDate || !endDate) return false;
    const start = new Date(startDate);
    const end = new Date(endDate);
    return isAfter(date, start) && isBefore(date, end);
  };

  const isDateSelected = (date: Date) => {
    if (startDate && isSameDay(date, new Date(startDate))) return 'start';
    if (endDate && isSameDay(date, new Date(endDate))) return 'end';
    return null;
  };

  const isDateDisabled = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const checkDate = new Date(date);
    checkDate.setHours(0, 0, 0, 0);
    return isBefore(checkDate, today);
  };

  const renderCalendar = (monthOffset: number) => {
    const displayMonth = monthOffset === 0 ? currentMonth : addMonths(currentMonth, monthOffset);
    const days = getDaysInMonth(displayMonth);
    const monthName = format(displayMonth, 'MMMM yyyy');

    return (
      <div className="flex-1">
        <div className="text-center font-semibold text-gray-800 mb-2 text-sm">
          {monthName}
        </div>
        <div className="grid grid-cols-7 gap-0.5">
          {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((day) => (
            <div key={day} className="text-center text-xs font-medium text-gray-500 py-1">
              {day}
            </div>
          ))}
          {days.map((date, idx) => {
            const selected = isDateSelected(date);
            const inRange = isDateInRange(date);
            const isDisabled = isDateDisabled(date);
            const isCurrentMonth = isSameMonth(date, displayMonth);

            return (
              <button
                key={idx}
                onClick={() => handleDateClick(date)}
                disabled={isDisabled}
                className={`
                  h-8 w-full rounded text-xs
                  ${!isCurrentMonth ? 'text-gray-300' : ''}
                  ${isDisabled ? 'text-gray-300 cursor-not-allowed' : 'hover:bg-blue-50 cursor-pointer'}
                  ${selected === 'start' ? 'bg-blue-600 text-white font-semibold' : ''}
                  ${selected === 'end' ? 'bg-blue-600 text-white font-semibold' : ''}
                  ${inRange ? 'bg-blue-100' : ''}
                  ${!selected && !inRange && !isDisabled && isCurrentMonth ? 'text-gray-700' : ''}
                `}
              >
                {format(date, 'd')}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="relative" ref={pickerRef}>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Enter rental period*
      </label>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3 border border-gray-300 rounded-lg text-left focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
      >
        {startDate && endDate ? (
          <span className="text-gray-800">
            {format(new Date(startDate), 'MM/dd/yyyy')} - {format(new Date(endDate), 'MM/dd/yyyy')}
          </span>
        ) : (
          <span className="text-gray-400">Pick your start & end dates</span>
        )}
      </button>

      {isOpen && (
        <div className="absolute z-50 mt-2 bg-white rounded-lg shadow-2xl border border-gray-200 p-4 right-0" style={{ width: '580px' }}>
          {/* Start and End Labels at Top */}
          <div className="flex justify-between items-center mb-4 px-2">
            <div className="flex-1 text-center">
              <div className="text-sm font-semibold text-gray-800 mb-1">Start</div>
              <div className="text-xs text-gray-500">
                {startDate ? format(new Date(startDate), 'MM/dd/yyyy') : 'Please select'}
              </div>
            </div>
            <div className="flex-1 text-center">
              <div className="text-sm font-semibold text-gray-800 mb-1">End</div>
              <div className="text-xs text-gray-500">
                {endDate ? format(new Date(endDate), 'MM/dd/yyyy') : 'Please select'}
              </div>
            </div>
          </div>

          {/* Dual Calendar with Navigation in Middle */}
          <div className="flex gap-1 mb-4 items-start">
            {renderCalendar(0)}
            
            {/* Navigation Arrows in Middle */}
            <div className="flex flex-col gap-2 justify-center pt-6">
              <button
                onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                className="p-1 hover:bg-gray-100 rounded"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <button
                onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                className="p-1 hover:bg-gray-100 rounded"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
            
            {renderCalendar(1)}
          </div>

          {/* Done Button */}
          <div className="flex justify-end">
            <button
              onClick={handleDone}
              className="px-12 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium text-sm"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
