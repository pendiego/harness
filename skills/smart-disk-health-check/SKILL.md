---
name: smart-disk-health-check
description: "Use to read SATA or NVMe SMART health with smartctl (smartmontools) and judge wear, media errors, and temperature; a disk showing no SMART data is not proof of health."
---

# Disk SMART health check (smartctl)

## Discover
- `smartctl --scan` lists devices. NVMe may appear as `/dev/sdX -d nvme`, not `/dev/nvme0`. Use the exact type flag shown.
- Full report: `smartctl -a <dev> [-d nvme|sat]`.

## Windows-style generic drives
- Some OS summary tools show Wear = 0% and blank fields for generic drives. That is not proof of health. Read SMART directly.

## SATA attributes to read
- `Reallocated_Sector_Ct`, `Current_Pending_Sector`, `Offline_Uncorrectable`: any non-zero, growing value is a warning.
- CRC error counter: rising count points to cable or interface, not the platter.
- "No Errors Logged" in the error log is a good sign.
- Generic brands may use undocumented `Total_LBAs_Written` units. Do not convert to TB without a documented unit.

## NVMe fields to read
- `Critical Warning`: must be 0.
- `Percentage Used`: real wear estimate.
- `Available Spare` vs `Available Spare Threshold`.
- `Data Units Written`: one unit = 512,000 bytes.
- `Media and Data Integrity Errors`: must be 0.
- `Unsafe Shutdowns`: informational; high counts suggest power loss events.
- Temperature against the 90 C warning limit.

## Reporting
- Quote the exact field values with the device name. Mark conclusions beyond the numbers as [INFERENCE].
- Remove any temporary tool install after reading, if the user asked for a temporary install.
