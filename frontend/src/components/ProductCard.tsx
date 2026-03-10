import Link from 'next/link';
import { Item } from '@/types';

interface ProductCardProps {
  item: Item;
}

export default function ProductCard({ item }: ProductCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow overflow-hidden relative">
      {/* Product Image */}
      <div className="h-48 bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center">
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={item.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="text-6xl">{getCategoryIcon(item.category)}</div>
        )}
      </div>

      {/* Product Info */}
      <div className="p-4">
        <h3 className="font-semibold text-lg text-gray-800 mb-2 line-clamp-2">
          {item.title}
        </h3>
        
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
          {item.description}
        </p>

        <div className="flex items-center mb-2">
          <span className="text-yellow-500 mr-1">★</span>
          <span className="text-sm font-medium">{item.ratings.toFixed(1)}</span>
        </div>

        <div className="flex items-center justify-between gap-2 pt-3 border-t">
          <Link href={`/products/${item.id}`} className="flex-1">
            <button className="w-full px-4 py-2 bg-white hover:bg-gray-50 text-blue-600 font-medium rounded-lg border border-blue-600 transition">
              Details
            </button>
          </Link>
          <Link href={`/checkout?itemId=${item.id}&quantity=1`} className="flex-1">
            <button className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition">
              Book Now
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}

function getCategoryIcon(category: string): string {
  const icons: { [key: string]: string } = {
    scooters: '🛴',
    wheelchairs: '♿',
    'baby-kids': '👶',
    medical: '🏥',
    party: '🎉',
    bikes: '🚴',
    'golf-carts': '⛳',
    atvs: '🏍️',
    camping: '⛺',
  };
  return icons[category.toLowerCase()] || '📦';
}
