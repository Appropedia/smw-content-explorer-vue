//Apply sorting to objects in a fashion similar to Array.prototype.sort. The optional compare
//function takes values 'a' and 'b' as objects in the form { key, value } and should return a
//positive value, negative value or zero to indicate their order.
export function sortObject(obj, compareFunction) {
  //Sort by key if no compare function is provided
  const doCompare = compareFunction ?? ((a, b) => a.key.localeCompare(b.key))

  //Decompose the object entries, sort them and reconstruct a new object
  return Object.fromEntries(
    Object.entries(obj).sort(
      ([ka, va], [kb, vb]) => doCompare({ key: ka, value: va }, { key: kb, value: vb })
    )
  )
}

//Apply mapping to objects in a fashion similar to Array.prototype.map. The callback function takes
//the value, key and the original object as its parameters and returns the value for the new object.
export function mapObject(obj, callbackFunction) {
  return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, callbackFunction(v, k, obj)]))
}

//Apply filtering to objects in a fashion similar to Array.prototype.filter. The callback function
//takes the value, key and the original object as its parameters and returns a truthy value to keep
//the entry or a falsy value to discard it.
export function filterObject(obj, callbackFunction) {
  return Object.fromEntries(Object.entries(obj).filter(([k, v]) => callbackFunction(v, k, obj)))
}

//Given two objects that contain JSON data exclusively, merge the source into the destination by
//recursively merging or overwriting fields.
export function appendJSONObject(dst, src) {
  //Iterate over the key/value pairs of the source JSON object
  for (const [k, v] of Object.entries(src)) {
    if (typeof v === 'object') {
      //Composite values are merged
      if (Array.isArray(v)) {
        //Arrays are extended
        dst[k] ??= []
        dst[k].push(...v)
      }
      else {
        //Child objects are appended recursively
        dst[k] ??= {}
        appendJSONObject(dst[k], v)
      }
    }
    else {
      //Single values are appended or overwritten
      dst[k] = v
    }
  }
}
