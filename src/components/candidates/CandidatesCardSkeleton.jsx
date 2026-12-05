import "./CandidatesCard.css";

const CandidatesCardSkeleton = ({ count = 4 }) => {
  return (
    <div className="cc-card-list">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="skeleton-card candidate-card-new cc-card-refined">
          <div className="animate-pulse">
            <div className="cc-card-shell">
              <div className="cc-card-main">
                <div className="cc-card-header">
                  <div className="skeleton-line w-5 h-5 rounded" />
                  <div className="flex-1">
                    <div className="skeleton-line w-48 h-6 mb-2" />
                    <div className="skeleton-line w-56 h-3" />
                  </div>
                </div>
                <div className="cc-rows-grid">
                  <div className="cc-rows-col">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div key={i} className="skeleton-line w-full h-4" />
                    ))}
                  </div>
                  <div className="cc-rows-col">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="skeleton-line w-full h-4" />
                    ))}
                  </div>
                </div>
              </div>
              <div className="cc-right-rail">
                <div className="skeleton-avatar w-24 h-24" />
                <div className="skeleton-line w-full h-9 rounded-lg" />
                <div className="skeleton-line w-full h-9 rounded-lg" />
                <div className="skeleton-line w-full h-9 rounded-lg" />
              </div>
              <div className="cc-util-rail">
                <div className="skeleton-line w-6 h-6 rounded" />
                <div className="skeleton-line w-6 h-6 rounded" />
                <div className="skeleton-line w-6 h-6 rounded" />
              </div>
            </div>
            <div className="skeleton-line h-14 rounded-xl mx-5" />
            <div className="cc-card-footer">
              <div className="skeleton-line w-2/3 h-4" />
              <div className="skeleton-badge w-28" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default CandidatesCardSkeleton;
