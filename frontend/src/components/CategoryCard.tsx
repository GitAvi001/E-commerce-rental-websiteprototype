interface CategoryCardProps {
  category: {
    id: string;
    name: string;
    icon: string;
  };
  isSelected: boolean;
  onClick: () => void;
}

export default function CategoryCard({ category, isSelected, onClick }: CategoryCardProps) {
  return (
    <button
      onClick={onClick}
      className={`p-4 rounded-xl transition-all ${
        isSelected
          ? 'bg-primary text-white shadow-lg scale-105'
          : 'bg-white hover:bg-gray-50 text-gray-800 shadow-md hover:shadow-lg'
      }`}
    >
      <div className="text-4xl mb-2">{category.icon}</div>
      <div className="text-sm font-semibold">{category.name}</div>
    </button>
  );
}
