/**
 * Sorts the elements of this array **in place** and returns the same array.
 *
 * @this {Array}
 * @param {Function} [compareFn] - Function that defines the sort order, invoked as
 *   `compareFn(a, b)`. If omitted, elements are converted to strings and sorted by UTF-16
 *   code unit values. Should return a negative number if `a` should sort before `b`, a
 *   positive number if `a` should sort after `b`, or `0` if they are equal.
 * @returns {Array} This same array, sorted.
 */
Array.prototype.mySort = function (compareFn) {
  throw new Error('Not implemented');
};
