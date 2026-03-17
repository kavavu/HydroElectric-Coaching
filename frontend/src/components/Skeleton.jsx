/**
 * HydroElite Coaching - Skeleton Loaders
 * Premium loading states for optimal UX
 */

/**
 * Card Skeleton Component
 * Used for grids (sessions, products, galas)
 */
export const CardSkeleton = () => (
  <div className="animate-pulse bg-white/5 backdrop-blur-sm rounded-2xl overflow-hidden border border-white/10">
    {/* Image placeholder */}
    <div className="h-48 bg-gradient-to-r from-white/10 to-white/5" />
    
    {/* Content placeholder */}
    <div className="p-5 space-y-3">
      {/* Title */}
      <div className="h-5 bg-white/10 rounded w-3/4" />
      
      {/* Subtitle/Badge */}
      <div className="flex gap-2">
        <div className="h-4 bg-white/10 rounded w-20" />
        <div className="h-4 bg-white/10 rounded w-16" />
      </div>
      
      {/* Description lines */}
      <div className="space-y-2 pt-2">
        <div className="h-3 bg-white/10 rounded w-full" />
        <div className="h-3 bg-white/10 rounded w-5/6" />
      </div>
      
      {/* Price and Button */}
      <div className="flex justify-between items-center pt-3">
        <div className="h-5 bg-white/10 rounded w-20" />
        <div className="h-9 bg-white/10 rounded-lg w-28" />
      </div>
    </div>
  </div>
);

/**
 * Card Grid Skeleton
 * Multiple card skeletons for page loading states
 */
export const CardGridSkeleton = ({ count = 6 }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
    {Array.from({ length: count }).map((_, index) => (
      <CardSkeleton key={index} />
    ))}
  </div>
);

/**
 * Page Skeleton
 * Full page loading state with hero and content areas
 */
export const PageSkeleton = () => (
  <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900">
    {/* Hero Skeleton */}
    <div className="relative overflow-hidden">
      {/* Background gradient placeholder */}
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-900/30 via-blue-900/20 to-slate-900/50" />
      
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
        {/* Hero Title */}
        <div className="text-center space-y-4 mb-12">
          <div className="h-12 bg-white/10 rounded-lg w-3/4 max-w-2xl mx-auto animate-pulse" />
          <div className="h-6 bg-white/10 rounded w-1/2 max-w-xl mx-auto animate-pulse" />
        </div>
        
        {/* Hero Stats/Features */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto">
          {[1, 2, 3].map((i) => (
            <div 
              key={i} 
              className="h-20 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 animate-pulse"
            />
          ))}
        </div>
      </div>
    </div>
    
    {/* Content Skeleton */}
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Section Title */}
      <div className="flex justify-between items-center mb-8">
        <div className="h-8 bg-white/10 rounded w-48 animate-pulse" />
        <div className="h-8 bg-white/10 rounded w-24 animate-pulse" />
      </div>
      
      {/* Cards Grid */}
      <CardGridSkeleton count={6} />
    </div>
  </div>
);

/**
 * Text Line Skeleton
 * For paragraph or list loading states
 */
export const TextSkeleton = ({ lines = 3 }) => (
  <div className="space-y-2">
    {Array.from({ length: lines }).map((_, index) => (
      <div 
        key={index}
        className={`h-4 bg-white/10 rounded animate-pulse ${
          index === lines - 1 ? 'w-3/4' : 'w-full'
        }`}
      />
    ))}
  </div>
);

/**
 * Hero Skeleton
 * For the main hero section loading state
 */
export const HeroSkeleton = () => (
  <div className="relative min-h-[70vh] flex items-center justify-center overflow-hidden">
    {/* Animated background */}
    <div className="absolute inset-0 bg-gradient-to-br from-cyan-900/50 via-blue-950 to-slate-900">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-cyan-500/10 via-transparent to-transparent animate-pulse" />
    </div>
    
    {/* Content */}
    <div className="relative z-10 text-center px-4 max-w-4xl mx-auto space-y-6">
      <div className="h-16 md:h-20 bg-white/10 rounded-2xl w-full max-w-3xl mx-auto animate-pulse" />
      <div className="h-6 md:h-8 bg-white/10 rounded-xl w-3/4 max-w-2xl mx-auto animate-pulse" />
      <div className="h-4 bg-white/10 rounded-lg w-1/2 max-w-md mx-auto animate-pulse" />
      
      {/* CTA Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center pt-6">
        <div className="h-12 bg-white/10 rounded-full w-48 animate-pulse" />
        <div className="h-12 bg-white/10 rounded-full w-48 animate-pulse" />
      </div>
    </div>
  </div>
);

/**
 * Table Skeleton
 * For admin dashboard or data tables
 */
export const TableSkeleton = ({ rows = 5, cols = 4 }) => (
  <div className="bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 overflow-hidden">
    {/* Header */}
    <div className="grid gap-4 p-4 border-b border-white/10 bg-white/5">
      {Array.from({ length: cols }).map((_, index) => (
        <div key={index} className="h-5 bg-white/10 rounded animate-pulse" />
      ))}
    </div>
    
    {/* Rows */}
    {Array.from({ length: rows }).map((_, rowIndex) => (
      <div 
        key={rowIndex}
        className="grid gap-4 p-4 border-b border-white/10 last:border-0"
      >
        {Array.from({ length: cols }).map((_, colIndex) => (
          <div 
            key={colIndex} 
            className="h-4 bg-white/10 rounded animate-pulse"
            style={{ width: colIndex === 0 ? '80%' : '60%' }}
          />
        ))}
      </div>
    ))}
  </div>
);

export default {
  CardSkeleton,
  CardGridSkeleton,
  PageSkeleton,
  TextSkeleton,
  HeroSkeleton,
  TableSkeleton,
};
