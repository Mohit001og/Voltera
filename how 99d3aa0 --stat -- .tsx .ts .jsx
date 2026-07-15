[33mcommit 99d3aa0a048ee00a077f85c8e6091fa97311247d[m
Author: Mohit <inampudimohit@gmail.com>
Date:   Mon Jul 13 15:43:01 2026 +0530

    Merge redesigned Stitch UI with legacy backend integration

 backend/voltera.db                                 | Bin [31m409600[m -> [32m512000[m bytes
 .../4c980360bdd7d0e58667483ea8812d78bbb4f529.md    | 253 [32m++++++[m
 .../5c505536576e7a48901616c383613fd9a2f900ca.png   | Bin [31m127286[m -> [32m0[m bytes
 .../6416c9b37ba818cc6bd7f6fa4899751808199f59.md    | 238 [32m++++++[m
 .../6785a0e0fa7282d8b27ccd2e4ab78abbc11ba1b8.png   | Bin [31m0[m -> [32m137789[m bytes
 .../b23992b04e1815217b2f2090f358b4690e47bfe5.png   | Bin [31m83198[m -> [32m0[m bytes
 .../b4ae7f01bbe5b094a5dd3c737b5ad2d87f04e5d5.png   | Bin [31m0[m -> [32m88083[m bytes
 .../b9d3aca776c439f1eca8b8b60b751badf5c69b3a.png   | Bin [31m0[m -> [32m137770[m bytes
 .../bc495111b3f26d5138a015971b424e3cee8cda09.png   | Bin [31m127312[m -> [32m0[m bytes
 .../c8cbda925b3c9a48f1044ea7aa1383a4b6af3f61.png   | Bin [31m64993[m -> [32m0[m bytes
 .../ecf76a0362e5290a6c61fcdc4d439e111535f876.png   | Bin [31m0[m -> [32m127167[m bytes
 e2e/playwright-report/index.html                   |   2 [32m+[m[31m-[m
 .../screenshots/01-landing-page.png                | Bin [31m4714[m -> [32m0[m bytes
 e2e/test-report.md                                 |  54 [32m+[m[31m-[m
 e2e/test-results/.last-run.json                    |   3 [32m+[m[31m-[m
 .../error-context.md                               | 147 [31m----[m
 .../test-failed-1.png                              | Bin [31m4714[m -> [32m0[m bytes
 .../error-context.md                               | 215 [31m-----[m
 .../test-failed-1.png                              | Bin [31m4714[m -> [32m0[m bytes
 .../error-context.md                               | 214 [31m-----[m
 .../test-finished-1.png                            | Bin [31m0[m -> [32m127167[m bytes
 .../error-context.md                               | 238 [32m++++++[m
 .../test-failed-1.png                              | Bin [31m0[m -> [32m137789[m bytes
 .../test-finished-1.png                            | Bin [31m0[m -> [32m88083[m bytes
 .../error-context.md                               | 253 [32m++++++[m
 .../test-failed-1.png                              | Bin [31m0[m -> [32m137770[m bytes
 frontend/src/App.tsx                               |   7 [32m+[m
 frontend/src/components/layout/AppLayout.tsx       |  53 [32m+[m[31m-[m
 frontend/src/features/garage/VehicleGarage.tsx     |   5 [32m+[m[31m-[m
 frontend/src/features/trips/TripPlanner.tsx        |   1 [32m+[m
 frontend/src/pages/Dashboard.tsx                   | 198 [32m+++[m[31m--[m
 frontend/src/pages/Garage.tsx                      | 524 [32m+++++++++[m[31m---[m
 frontend/src/pages/Login.tsx                       |   1 [32m+[m
 frontend/src/pages/Profile.tsx                     |  14 [32m+[m[31m-[m
 frontend/src/pages/Register.tsx                    |   6 [32m+[m[31m-[m
 frontend/src/pages/TripHistory.tsx                 | 908 [32m++++++++++++++++++[m[31m---[m
 36 files changed, 2400 insertions(+), 934 deletions(-)
