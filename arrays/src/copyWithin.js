/**
 * Copies a sequence of elements of this array to another position **in the
 * same array**, without changing its length, and returns the same array.
 *
 * @this {Array}
 * @param {number} target - Zero-based index at which to copy the sequence to. Negative
 *   values count back from the end of this array.
 * @param {number} [start=0] - Zero-based index at which to start copying elements from.
 *   Negative values count back from the end of this array.
 * @param {number} [end=this.length] - Zero-based index at which to end copying elements
 *   from (exclusive). Negative values count back from the end of this array.
 * @returns {Array} This same array, with elements copied within it.
 */
Array.prototype.myCopyWithin = function (target, start, end) {
  throw new Error('Not implemented');
};
