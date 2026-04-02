export function cleanObject(obj) {
  Object.keys(obj).forEach((key) => {
    if (!obj[key] || key === "__typename") {
      delete obj[key];
    } else if (typeof obj[key] === "object") {
      cleanObject(obj[key]);
    }
  });
}

export function pickBySchema(obj, schema) {
  if (typeof obj !== "object" || obj === null) {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map((item) => pickBySchema(item, schema));
  }

  const result = {};

  for (const key in schema) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      const rule = schema[key];

      if (rule === true) {
        result[key] = obj[key];
      } else if (typeof rule === "object" && rule !== null) {
        result[key] = pickBySchema(obj[key], rule);
      }
    }
  }

  return result;
}

export function flattenArraysInObject(input, inArray = false) {
  if (Array.isArray(input)) {
    const flatItems = input.map((item) => flattenArraysInObject(item, true));
    return flatItems.join(", ");
  }

  if (typeof input === "object" && input !== null) {
    if (inArray) {
      const values = Object.values(input).map((value) => flattenArraysInObject(value, true));
      return values.join(": ");
    }

    const result = {};
    for (const key in input) {
      if (Object.prototype.hasOwnProperty.call(input, key)) {
        result[key] = flattenArraysInObject(input[key], false);
      }
    }
    return result;
  }

  return input;
}

export function findFirstNestedMatch(input, predicate, visited = new WeakSet()) {
  if (!input || typeof input !== "object") {
    return null;
  }

  if (visited.has(input)) {
    return null;
  }

  visited.add(input);

  if (predicate(input)) {
    return input;
  }

  if (Array.isArray(input)) {
    for (const item of input) {
      const match = findFirstNestedMatch(item, predicate, visited);
      if (match) {
        return match;
      }
    }
    return null;
  }

  for (const value of Object.values(input)) {
    const match = findFirstNestedMatch(value, predicate, visited);
    if (match) {
      return match;
    }
  }

  return null;
}
