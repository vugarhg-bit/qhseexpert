// Corrections to the encrypted method statement library that wait for the next build with its key.
// A correction applies only while the old text is there, so it does nothing after the rebuild; the file can then be removed.
const HV = {"actions": ["Record joint positions with coordinates, backfill bays and place markers", "Remove earths and permits in programme order", "Restore cable boxes, clamps and earthing straps", "Confirm that test leads are disconnected and all persons are clear", "Energise from one end without load and check voltage and phase rotation", "Load, check joint temperature later and issue as-built data", "If phasing or protection is not right, open the switch again, earth and correct it before load"], "key": [0, 1, 4, 5], "short": ["Record joint positions with coordinates, backfill bays and place markers", "Remove earths and permits in programme order", "Restore cable boxes, clamps and earthing straps", "Confirm that test leads are disconnected and all persons are clear", "Energise from one end without load and check voltage and phase rotation", "Load, check joint temperature later and issue as-built data", "If phasing or protection is not right, open the switch again, earth and correct it before load"]};
export function fixMsLibrary(lib) {
  const s = lib?.hv_cable_work?.stages?.[5];
  // Joint bays were backfilled after energising.
  if (s?.actions?.includes("Backfill bays, place markers and issue as-built data")) Object.assign(s, HV);
  return lib;
}
