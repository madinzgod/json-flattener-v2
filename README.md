# json-flattener-v2

[![make.fun · u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/madinzgod/json-flattener-v2/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/madinzgod/json-flattener-v2/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

Fastest nested JSON flattener to dotted CSV for the make.fun bounty
[u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce).

`main.ts` (Node 22, standard library only) reads the JSON array from
`/input/<id>.in`, flattens nested plain objects into dotted columns, keeps
arrays as compact JSON, sorts column names with JavaScript's default string
order, and writes CSV with LF line ends to `/output/<id>.out`.

Design for speed: one `JSON.parse`, a recursive walk storing flat
`[columnIndex, cell]` pairs per row, a null-prototype column index map, one
default sort, an `Int32Array` position map, then sparse row arrays joined
into a single output string written in one call.
