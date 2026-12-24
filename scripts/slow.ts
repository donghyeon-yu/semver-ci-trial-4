const millisecondsOfATestFile = 10_000;

if (process.env.NODE_TEST_CONTEXT !== undefined) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, millisecondsOfATestFile);
}
