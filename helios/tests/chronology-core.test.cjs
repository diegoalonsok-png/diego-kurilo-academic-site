const {test}=require('node:test'),assert=require('node:assert/strict'),C=require('../chronology-core.js');
test('USNO/JPL Julian day reference and Gregorian reform',()=>{
 assert.equal(C.jdn(2000,1,1,'gregorian'),2451545);
 assert.equal(C.jdn(2000,1,1,'julian'),2451558);
 assert.equal(C.jdn(1582,10,4,'julian'),2299160);
 assert.equal(C.jdn(1582,10,15,'gregorian'),2299161);
 assert.equal(C.jdn(1978,1,1,'gregorian'),2443510);
 assert.equal(C.jdn(-4000,1,1,'julian')+366,C.jdn(-3999,1,1,'julian'));
});
test('Calendar-year precision, leap years, BCE and crossing era',()=>{
 const a=C.interval('-479','julian','source'),b=C.interval('-479-08/-479-09','julian');
 assert.equal(a.end_jdn-a.start_jdn+1,365);assert.equal(b.end_jdn-b.start_jdn+1,61);
 assert.equal(C.compare(a,b).overlap_days,61);
 assert.equal(C.compare(C.interval('0-12-31','julian'),C.interval('1-01-01','julian')).minimum_days_b_minus_a,1);
 assert.equal(C.interval('1900-02','gregorian').end_jdn-C.interval('1900-02','gregorian').start_jdn+1,28);
 assert.equal(C.interval('1900-02','julian').end_jdn-C.interval('1900-02','julian').start_jdn+1,29);
});
test('Overlapping and disjoint intervals bound elapsed time without invented date',()=>{
 const a=C.interval('2000-01-03/2000-01-05','gregorian'),b=C.interval('2000-01-04/2000-01-09','gregorian');
 assert.deepEqual(C.compare(a,b),{minimum_days_b_minus_a:-1,maximum_days_b_minus_a:6,overlap_days:2,relation:'possible_same_day'});
 assert.equal(C.compare(b,C.interval('1999','gregorian')).relation,'b_before_a');
});
test('Invalid inputs fail closed',()=>{
 for(const str of ['', '2000-00','1900-02-29','2000-04-31','3001','2000-02/2000-01','1/2/3','-4001','2000-1'])assert.throws(()=>C.interval(str,'gregorian'));
 assert.throws(()=>C.interval('2000','unknown'));
});
