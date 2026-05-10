const buildPagination = (page, limit, totalCount) => {
  const currentPage = Math.max(1, parseInt(page, 10) || 1);
  const perPage = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
  const totalPages = Math.ceil(totalCount / perPage);
  const skip = (currentPage - 1) * perPage;

  return {
    skip,
    take: perPage,
    meta: {
      currentPage,
      perPage,
      totalCount,
      totalPages,
      hasNextPage: currentPage < totalPages,
      hasPrevPage: currentPage > 1,
    },
  };
};

const generateSequentialNumber = (prefix, count) => {
  const padded = String(count).padStart(5, '0');
  return `${prefix}-${padded}`;
};

module.exports = { buildPagination, generateSequentialNumber };
