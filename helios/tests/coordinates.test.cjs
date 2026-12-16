'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),{parsePair}=require('../coordinates.js');
test('decimal and cardinal observer coordinates',()=>{assert.deepEqual(parsePair('-34.6037, -58.3816'),{lat:-34.6037,lon:-58.3816});assert.deepEqual(parsePair('51.5074 -0.1278'),{lat:51.5074,lon:-.1278});assert.deepEqual(parsePair('34° 30′ 0″ S, 58° 15′ 0″ O'),{lat:-34.5,lon:-58.25});assert.deepEqual(parsePair('139.65 E 35.67 N'),{lat:35.67,lon:139.65});assert.deepEqual(parsePair('0, 0'),{lat:0,lon:0});});
test('invalid coordinates do not silently select another location',()=>{for(const x of ['91,0','0,181','34° 60′ S 58° W','34 N 55 N','-34 S 58 W','foo','34 58 2',''])assert.throws(()=>parsePair(x));});

test('decimal comma with semicolon separator',()=>assert.deepEqual(parsePair('48,8566; 2,3522'),{lat:48.8566,lon:2.3522}));
