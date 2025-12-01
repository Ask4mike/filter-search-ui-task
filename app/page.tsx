"use client"
import { useState, useEffect, useMemo } from "react";
import { Search, Filter, X } from "lucide-react";
import { MOCK_DATA, CATEGORIES, Stock } from "@/data/stocks";

// Custom Hook: Debounce
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}

// Component: Filter Panel
interface FilterPanelProps {
  selectedCategories: string[];
  onCategoryToggle: (category: string) => void;
  onClearFilters: () => void;
  hasActiveFilters: boolean;
}

function FilterPanel({
  selectedCategories,
  onCategoryToggle,
  onClearFilters,
  hasActiveFilters,
}: FilterPanelProps) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Categories</h3>
        <div className="space-y-2">
          {CATEGORIES.map((category) => (
            <label
              key={category}
              className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 p-2 rounded transition-colors"
            >
              <input
                type="checkbox"
                checked={selectedCategories.includes(category)}
                onChange={() => onCategoryToggle(category)}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                aria-label={`Filter by ${category}`}
              />
              <span className="text-sm text-gray-700">{category}</span>
            </label>
          ))}
        </div>
      </div>

      {hasActiveFilters && (
        <button
          onClick={onClearFilters}
          className="w-full px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          Clear All Filters
        </button>
      )}
    </div>
  );
}

// Component: Stock Card
interface StockCardProps {
  stock: Stock;
}

function StockCard({ stock }: StockCardProps) {
  return (
    <article
      className="bg-white rounded-lg shadow-sm p-5 hover:shadow-md transition-shadow focus-within:ring-2 focus-within:ring-blue-500"
      tabIndex={0}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-1">
            {stock.name}
          </h3>
          <span className="inline-block px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded">
            {stock.category}
          </span>
        </div>
        <span
          className={`px-2 py-1 text-xs font-medium rounded ${
            stock.status === "active"
              ? "bg-green-100 text-green-800"
              : "bg-gray-100 text-gray-800"
          }`}
        >
          {stock.status}
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {stock.tags.map((tag, idx) => (
          <span
            key={idx}
            className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded"
          >
            {tag}
          </span>
        ))}
      </div>
    </article>
  );
}

// Component: Empty State
interface EmptyStateProps {
  onClearFilters: () => void;
  hasActiveFilters: boolean;
}

function EmptyState({ onClearFilters, hasActiveFilters }: EmptyStateProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm p-12 text-center">
      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <Search className="w-8 h-8 text-gray-400" aria-hidden="true" />
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">
        No results found
      </h3>
      <p className="text-gray-600 mb-4">
        Try adjusting your search or filter criteria
      </p>
      {hasActiveFilters && (
        <button
          onClick={onClearFilters}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          Clear All Filters
        </button>
      )}
    </div>
  );
}

// Component: Mobile Filter Overlay
interface MobileFilterOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCategories: string[];
  onCategoryToggle: (category: string) => void;
  onClearFilters: () => void;
  hasActiveFilters: boolean;
}

function MobileFilterOverlay({
  isOpen,
  onClose,
  selectedCategories,
  onCategoryToggle,
  onClearFilters,
  hasActiveFilters,
}: MobileFilterOverlayProps) {
  if (!isOpen) return null;

  return (
    <div className="lg:hidden fixed inset-0 z-50 overflow-hidden">
      <div
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="absolute right-0 top-0 bottom-0 w-full max-w-sm bg-white shadow-xl">
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Close filters"
          >
            <X className="w-6 h-6 text-gray-600" aria-hidden="true" />
          </button>
        </div>
        <div
          className="p-6 overflow-y-auto"
          style={{ maxHeight: "calc(100vh - 80px)" }}
        >
          <FilterPanel
            selectedCategories={selectedCategories}
            onCategoryToggle={onCategoryToggle}
            onClearFilters={onClearFilters}
            hasActiveFilters={hasActiveFilters}
          />
        </div>
      </div>
    </div>
  );
}

// Main Page Component
export default function Home() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const debouncedSearch = useDebounce(searchTerm, 300);

  // Filter stocks
  const filteredData = useMemo(() => {
    return MOCK_DATA.filter((stock) => {
      const matchesSearch =
        stock.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        stock.tags.some((tag) =>
          tag.toLowerCase().includes(debouncedSearch.toLowerCase())
        );

      const matchesCategory =
        selectedCategories.length === 0 ||
        selectedCategories.includes(stock.category);

      return matchesSearch && matchesCategory;
    });
  }, [debouncedSearch, selectedCategories]);

  const toggleCategory = (category: string) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedCategories([]);
  };

  const hasActiveFilters = selectedCategories.length > 0 || searchTerm !== "";

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <h1 className="text-2xl font-bold text-gray-900">
            Stock Market Dashboard
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Filter and search through 60+ stocks
          </p>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block w-64 flex-shrink-0">
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
                <Filter className="w-5 h-5 text-gray-400" aria-hidden="true" />
              </div>
              <FilterPanel
                selectedCategories={selectedCategories}
                onCategoryToggle={toggleCategory}
                onClearFilters={clearFilters}
                hasActiveFilters={hasActiveFilters}
              />
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 min-w-0">
            {/* Search Bar */}
            <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 relative">
                  <label htmlFor="search" className="sr-only ">
                    Search stocks by name or tag
                  </label>
                  <Search
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
                    aria-hidden="true"
                  />
                  <input
                    id="search"
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search by name or tag..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                    aria-label="Search stocks by name or tag"
                  />
                </div>
                <button
                  onClick={() => setMobileFiltersOpen(true)}
                  className="lg:hidden flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                  aria-label="Open filters"
                >
                  <Filter className="w-5 h-5" aria-hidden="true" />
                  <span>
                    Filters{" "}
                    {selectedCategories.length > 0 &&
                      `(${selectedCategories.length})`}
                  </span>
                </button>
              </div>
            </div>

            {/* Results Count */}
            <div
              className="mb-4 text-sm text-gray-600"
              role="status"
              aria-live="polite"
              aria-atomic="true"
            >
              Showing {filteredData.length} of {MOCK_DATA.length} stocks
            </div>

            {/* Results Grid */}
            {filteredData.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredData.map((stock) => (
                  <StockCard key={stock.id} stock={stock} />
                ))}
              </div>
            ) : (
              <EmptyState
                onClearFilters={clearFilters}
                hasActiveFilters={hasActiveFilters}
              />
            )}
          </main>
        </div>
      </div>

      {/* Mobile Filter Overlay */}
      <MobileFilterOverlay
        isOpen={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        selectedCategories={selectedCategories}
        onCategoryToggle={toggleCategory}
        onClearFilters={clearFilters}
        hasActiveFilters={hasActiveFilters}
      />
    </div>
  );
}
