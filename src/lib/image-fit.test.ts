import { describe, expect, it } from "vitest";
import { fitWithin } from "./image-fit";

describe("fitting a photo for upload", () => {
  it("scales the long side down and keeps the shape", () => {
    expect(fitWithin(4000, 3000, 1280)).toEqual({ width: 1280, height: 960 });
    expect(fitWithin(3024, 4032, 1280)).toEqual({ width: 960, height: 1280 });
  });

  it("leaves small photos alone", () => {
    expect(fitWithin(800, 600, 1280)).toEqual({ width: 800, height: 600 });
  });
});
