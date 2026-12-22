# Tool Call Inspector evaluation

Two Codex runs implement the validator for the same offline browser app. The target skill supplies a reusable Draft 2020-12 engine. The [task](task.txt) and [contract](app/CONTRACT.md) describe the common work.

Once the paired agent workspaces exist in the standard with_skill and without_skill layout, grade each validator and create the real replay:

    node examples/schema/grade.mjs out/schema-ab/without_skill/outputs/validator.mjs out/schema-ab/without_skill.grade.json
    node examples/schema/grade.mjs out/schema-ab/with_skill/outputs/validator.mjs out/schema-ab/with_skill.grade.json
    node examples/schema/replay.mjs out/schema-ab

The replay command measures both model-produced validators in a common browser harness and records separate passes for the video. The default output directory is out/schema-ab/replay. Pass a new directory as the last argument to repeat the benchmark. The program keeps all ten measured times, prompt and output hashes, and the 30 correctness results for each side.

See the [model evaluation protocol](protocol.md) and [measurement protocol](benchmark/protocol.md). The local validator resource uses Ajv 8.20.0. The skill keeps the readable entrypoint and dependency notices with its browser bundle.
