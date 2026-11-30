import React from 'react';

/** Previous / next links for listing pages (real links: crawlable, and the app handles them without a reload). */
export const Pagination: React.FC<{ page: number; total: number; pageSize: number; hrefFor: (page: number) => string }> = ({
  page,
  total,
  pageSize,
  hrefFor,
}) => {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return null;
  return (
    <nav className="kd-pager" aria-label="पन्ने">
      {page > 1 ? (
        <a className="kd-btn kd-btn--secondary" href={hrefFor(page - 1)} rel="prev">
          ← पिछला
        </a>
      ) : (
        <span />
      )}
      <span className="kd-meta" aria-current="page">
        पेज {Math.min(page, pages)} / {pages}
      </span>
      {page < pages ? (
        <a className="kd-btn kd-btn--secondary" href={hrefFor(page + 1)} rel="next">
          अगला →
        </a>
      ) : (
        <span />
      )}
    </nav>
  );
};
