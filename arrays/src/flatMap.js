/**
 * Maps every element of this array using `callback`, then flattens the
 * result by one level. Equivalent to `map` followed by `flat(1)`, but
 * implemented as a single operation.
 *
 * @this {Array}
 * @param {Function} callback - Function invoked for each element as `callback(value, index, array)`;
 *   may return a single value or an array of values.
 * @param {*} [thisArg] - Value to use as `this` when executing `callback`.
 * @returns {Array} A new, flattened array.
 */
Array.prototype.myFlatMap = function (callback, thisArg) {
  throw new Error('Not implemented');
};
