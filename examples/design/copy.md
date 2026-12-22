# Material for Skill Replay

Skill Replay makes a side-by-side browser replay from two executions of the same task. Each pair uses the same model, starting files, and prompt. The target skill is available to only one side. Visitors can watch the recorded action and inspect the independently verified result.

The supplied 12-second video is an actual local experiment. In one GPT-6.2-Sol pair, the task was to implement a validator for recorded tool calls. Both implementations passed 30/30 correctness checks. Each browser validation batch processed 100,000 synthetic calls and matched 100,000 expected decisions. Across five runs per implementation in the same browser, the median was 920.2 ms without the target skill and 26.8 ms with it. The applied skill supplied an Ajv validator as a reusable local resource. The figures describe this task and local benchmark.

Use the actual media as evidence:
- assets/demo.mp4 is the comparison video.
- assets/demo-poster.png is a real frame from the result.
- assets/benchmark.json contains the measured times.
