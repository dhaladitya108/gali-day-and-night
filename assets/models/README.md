# Character credits

[Dog walk](https://sketchfab.com/3d-models/0972e51c873e4956a5da30e7668cd5d5) by [周芸儀](https://sketchfab.com/a850366), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Optimized for the web by paprika3D. Rescaled and reoriented, with a procedural gait, colour adjustment and a custom sitting pose in Gali.

People and motion capture from [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox), via [Avatar Studio](https://github.com/memoriesrohit/avatar-studio) by Rohit Biradar. Arjun, Carlos and Priya use their original outfits. The seated pose is specific to Gali.

Each binary stores little-endian uint32 counts for indices, coordinates per frame and frame count, then uint16 triangle indices, normalized uint16 UV pairs and signed int16 XYZ frames at 10,000 units per metre. The texture atlas contains the diffuse maps with hair alpha. The Dog uses one neutral stance (sample 21 of 24) with procedural steps and steering. People have seven samples each for Idle and Talk, plus the seated pose for Arjun.
```
MIT License

Copyright (c) 2020 Microsoft

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

```
