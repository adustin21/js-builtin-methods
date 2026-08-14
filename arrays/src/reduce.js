/**
 * Executes `callback` on each element of this array, passing in the return
 * value from the calculation on the preceding element, and returns the
 * final accumulated value.
 *
 * @this {Array}
 * @param {Function} callback - Reducer invoked as `callback(accumulator, value, index, array)`.
 * @param {*} [initialValue] - Value to use as the first argument to the first call of `callback`.
 *   If omitted, the first element of this array is used as the initial accumulator and iteration
 *   starts from the second element.
 * @returns {*} The single accumulated value.
 * @throws {TypeError} If this array is empty and no `initialValue` is provided.
 */
Array.prototype.myReduce = function (callback, initialValue) {
  throw new Error('Not implemented');
};
