const assert=require("node:assert/strict");
const {create,hasMotion}=require("../dist/splendor-cast.js");

for(const [theme,size] of [["woodland",12],["ember",16],["occult",12]]){
  for(let seed=0;seed<80;seed++){
    const cast=create(theme);
    const keys=Array.from({length:17},(_,i)=>i<12?"d"+i:"n"+(i-12));
    const unique=()=>new Set(keys.map(key=>cast.look(key).actor)).size;
    cast.reset(seed);
    cast.plan(keys);
    assert.equal(unique(),size,theme+" should represent the full roster");
    assert.equal(new Set(keys.map(key=>cast.look(key).slot)).size,keys.length);
    const obtained=cast.look(keys[3]);
    const first=keys[3];
    for(let n=17;n<57;n++){
      keys[n%keys.length]="d"+n;
      cast.plan(keys);
      assert.equal(unique(),size,theme+" after market refills");
      assert.equal(new Set(keys.map(key=>cast.look(key).slot)).size,keys.length);
    }
    assert.equal(cast.look(first).slot,obtained.slot,"a purchased card keeps its print");
    const restored=create(theme);
    restored.reset(seed,cast.snapshot());
    assert.deepEqual(restored.look(first),cast.look(first));
  }
}
assert.equal(create("original"),null);
assert.equal(hasMotion("woodland",300),true);
assert.equal(hasMotion("woodland",999),false);
console.log("Splendor casts: roster variety, alternate prints, refills and saved collection");
