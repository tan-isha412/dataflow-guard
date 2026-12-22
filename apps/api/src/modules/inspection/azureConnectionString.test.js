import { describe, it, expect } from "vitest";
import { detectAzureConnectionStrings } from "../../../src/modules/inspection/detectors/azureConnectionString.detector.js";

describe("detectAzureConnectionStrings", () => {
  it("detects a well-formed Azure Storage connection string", () => {
    const text =
      "DefaultEndpointsProtocol=https;AccountName=myaccount;AccountKey=abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789==;EndpointSuffix=core.windows.net";
    expect(detectAzureConnectionStrings(text)).toHaveLength(1);
  });

  it("does not match plain text mentioning Azure", () => {
    expect(detectAzureConnectionStrings("we store files in Azure")).toHaveLength(0);
  });
});
