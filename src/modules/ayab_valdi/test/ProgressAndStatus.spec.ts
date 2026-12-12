import "jasmine/src/jasmine";
import {
  completeProgressRow,
  hasProgressRowAdvanced,
  ProgressRowSnapshot,
} from "ayab_valdi/src/ProgressAndStatus";

function snapshot(
  currentRow: number,
  lineNumber: number,
  detail: string,
): ProgressRowSnapshot {
  return {
    currentRow,
    lineNumber,
    title: "To Be Selected",
    detail,
    bits: new Uint8Array([0]),
    knitStartNeedle: 0,
    knitNeedleCount: 8,
    machineWidth: 200,
    color: 0,
    altColor: null,
  };
}

describe("ProgressAndStatus", () => {
  it("preserves each completed row's own direction arrow", () => {
    const rightward = completeProgressRow(snapshot(1, 0, "K →"));
    const leftward = completeProgressRow(snapshot(2, 1, "K ←"));

    expect(rightward.title).toBe("Row 1");
    expect(rightward.detail).toBe("K →");
    expect(leftward.title).toBe("Row 2");
    expect(leftward.detail).toBe("K ←");
  });

  it("advances the completed row for another pass on the same pattern row", () => {
    const firstPass = snapshot(1, 0, "Pass 1/2 K →");
    const secondPass = snapshot(1, 1, "Pass 2/2 K ←");

    expect(hasProgressRowAdvanced(firstPass, secondPass)).toBeTrue();
    expect(completeProgressRow(firstPass).detail).toBe("Pass 1/2 K →");
    expect(completeProgressRow(secondPass).detail).toBe("Pass 2/2 K ←");
  });
});
