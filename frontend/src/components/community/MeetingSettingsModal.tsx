import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2, Save } from "lucide-react";
import { useTheme } from "../../App";

type AvailabilityRow = {
  dayOfWeek: number;
  dayLabel: string;
  isActive: boolean;
  startTime: string;
  endTime: string;
};

const DAY_LABELS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

interface MeetingSettingsModalProps {
  open: boolean;
  onClose: () => void;
}

const defaultRows = (): AvailabilityRow[] =>
  DAY_LABELS.map((label, index) => ({
    dayOfWeek: index,
    dayLabel: label,
    isActive: index >= 1 && index <= 5,
    startTime: "09:00",
    endTime: "17:00",
  }));

const MeetingSettingsModal: React.FC<MeetingSettingsModalProps> = ({ open, onClose }) => {
  const { isDarkMode } = useTheme();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [defaultMeetingLink, setDefaultMeetingLink] = useState("");
  const [slotSizeMinutes, setSlotSizeMinutes] = useState(30);
  const [availability, setAvailability] = useState<AvailabilityRow[]>(defaultRows());

  const token = localStorage.getItem("token");

  const isValid = useMemo(() => {
    if (defaultMeetingLink.trim() && !/^https?:\/\//i.test(defaultMeetingLink.trim())) {
      return false;
    }

    for (const row of availability) {
      if (row.isActive && (!row.startTime || !row.endTime || row.startTime >= row.endTime)) {
        return false;
      }
    }

    return true;
  }, [defaultMeetingLink, availability]);

  const fetchSettings = async () => {
    if (!open) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/community-admin/meeting-settings", {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to load meeting settings");
      }

      const payload = data.data || {};
      setDefaultMeetingLink(payload.defaultMeetingLink || "");
      setSlotSizeMinutes(payload.slotSizeMinutes || 30);

      const mappedRows = defaultRows().map((row) => {
        const existing = (payload.availability || []).find((item: any) => Number(item.dayOfWeek) === row.dayOfWeek);
        if (!existing) return row;
        return {
          ...row,
          isActive: !!existing.isActive,
          startTime: (existing.startTime || row.startTime).slice(0, 5),
          endTime: (existing.endTime || row.endTime).slice(0, 5),
        };
      });

      setAvailability(mappedRows);
    } catch (err: any) {
      setError(err.message || "Failed to fetch meeting settings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, [open]);

  const updateRow = (dayOfWeek: number, patch: Partial<AvailabilityRow>) => {
    setAvailability((prev) => prev.map((row) => (row.dayOfWeek === dayOfWeek ? { ...row, ...patch } : row)));
  };

  const handleSave = async () => {
    if (!isValid || saving) return;
    setSaving(true);
    setError(null);

    try {
      const res = await fetch("/api/community-admin/meeting-settings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          defaultMeetingLink: defaultMeetingLink.trim() || null,
          slotSizeMinutes,
          availability: availability.map((row) => ({
            dayOfWeek: row.dayOfWeek,
            isActive: row.isActive,
            startTime: row.startTime,
            endTime: row.endTime,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to save settings");
      }

      setSuccess("Meeting settings saved successfully");
      setTimeout(() => {
        setSuccess(null);
        onClose();
      }, 900);
    } catch (err: any) {
      setError(err.message || "Failed to save meeting settings");
    } finally {
      setSaving(false);
    }
  };

  if (!open) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 z-[120] flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ y: 16, opacity: 0, scale: 0.98 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 16, opacity: 0, scale: 0.98 }}
          onClick={(e) => e.stopPropagation()}
          className={`w-full max-w-3xl rounded-2xl border shadow-2xl overflow-hidden ${
            isDarkMode ? "bg-gray-900 border-gray-700" : "bg-white border-gray-200"
          }`}
        >
          <div
            className={`px-5 py-4 border-b flex items-center justify-between ${
              isDarkMode ? "border-gray-700" : "border-gray-200"
            }`}
          >
            <h2 className={`text-lg font-bold ${isDarkMode ? "text-white" : "text-[#04445F]"}`}>
              Meeting Availability
            </h2>
            <button
              onClick={onClose}
              className={`p-2 rounded-lg transition-colors ${
                isDarkMode ? "hover:bg-gray-800 text-gray-300" : "hover:bg-gray-100 text-gray-600"
              }`}
            >
              <X size={18} />
            </button>
          </div>

          <div className="px-5 py-4 space-y-4 max-h-[70vh] overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-16">
                <Loader2 className="animate-spin text-[#04445F]" size={28} />
              </div>
            ) : (
              <>
                <div>
                  <label className={`block text-sm font-semibold mb-1 ${isDarkMode ? "text-gray-200" : "text-[#04445F]"}`}>
                    Default meeting link (Zoom/Meet/Teams)
                  </label>
                  <input
                    value={defaultMeetingLink}
                    onChange={(e) => setDefaultMeetingLink(e.target.value)}
                    placeholder="https://zoom.us/j/..."
                    className={`w-full rounded-xl border px-3 py-2 text-sm outline-none ${
                      isDarkMode
                        ? "bg-gray-800 border-gray-700 text-gray-100 placeholder-gray-500"
                        : "bg-white border-gray-300 text-gray-700 placeholder-gray-400"
                    }`}
                  />
                </div>

                <div>
                  <label className={`block text-sm font-semibold mb-1 ${isDarkMode ? "text-gray-200" : "text-[#04445F]"}`}>
                    Slot size (minutes)
                  </label>
                  <select
                    value={slotSizeMinutes}
                    onChange={(e) => setSlotSizeMinutes(Number(e.target.value))}
                    className={`rounded-xl border px-3 py-2 text-sm outline-none ${
                      isDarkMode ? "bg-gray-800 border-gray-700 text-gray-100" : "bg-white border-gray-300 text-gray-700"
                    }`}
                  >
                    {[15, 30, 45, 60].map((value) => (
                      <option key={value} value={value}>
                        {value}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={`rounded-xl border ${isDarkMode ? "border-gray-700" : "border-gray-200"}`}>
                  <div className={`grid grid-cols-12 px-3 py-2 text-xs font-bold ${isDarkMode ? "text-gray-300 bg-gray-800" : "text-[#04445F] bg-gray-50"}`}>
                    <div className="col-span-4">Day</div>
                    <div className="col-span-2">Available</div>
                    <div className="col-span-3">Start</div>
                    <div className="col-span-3">End</div>
                  </div>

                  {availability.map((row) => (
                    <div
                      key={row.dayOfWeek}
                      className={`grid grid-cols-12 items-center px-3 py-2 border-t ${
                        isDarkMode ? "border-gray-700" : "border-gray-200"
                      }`}
                    >
                      <div className={`col-span-4 text-sm ${isDarkMode ? "text-gray-200" : "text-gray-700"}`}>{row.dayLabel}</div>

                      <div className="col-span-2">
                        <input
                          type="checkbox"
                          checked={row.isActive}
                          onChange={(e) => updateRow(row.dayOfWeek, { isActive: e.target.checked })}
                          className="h-4 w-4 accent-[#04445F]"
                        />
                      </div>

                      <div className="col-span-3 pr-2">
                        <input
                          type="time"
                          value={row.startTime}
                          onChange={(e) => updateRow(row.dayOfWeek, { startTime: e.target.value })}
                          disabled={!row.isActive}
                          className={`w-full rounded-lg border px-2 py-1.5 text-sm ${
                            isDarkMode
                              ? "bg-gray-800 border-gray-700 text-gray-100 disabled:opacity-50"
                              : "bg-white border-gray-300 text-gray-700 disabled:bg-gray-100"
                          }`}
                        />
                      </div>

                      <div className="col-span-3">
                        <input
                          type="time"
                          value={row.endTime}
                          onChange={(e) => updateRow(row.dayOfWeek, { endTime: e.target.value })}
                          disabled={!row.isActive}
                          className={`w-full rounded-lg border px-2 py-1.5 text-sm ${
                            isDarkMode
                              ? "bg-gray-800 border-gray-700 text-gray-100 disabled:opacity-50"
                              : "bg-white border-gray-300 text-gray-700 disabled:bg-gray-100"
                          }`}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {error && (
                  <div className="text-sm px-3 py-2 rounded-lg bg-red-50 text-red-600 border border-red-200">
                    {error}
                  </div>
                )}
              </>
            )}
          </div>

          <div
            className={`px-5 py-3 border-t flex justify-end gap-2 ${
              isDarkMode ? "border-gray-700" : "border-gray-200"
            }`}
          >
            <button
              onClick={onClose}
              className={`px-4 py-2 rounded-lg text-sm font-semibold ${
                isDarkMode ? "bg-gray-800 text-gray-200 hover:bg-gray-700" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={loading || saving || !isValid}
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-[#04445F] text-white hover:bg-[#03364D] disabled:opacity-50 flex items-center gap-2"
            >
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
              Save
            </button>
          </div>
        </motion.div>

        <AnimatePresence>
          {success && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="fixed bottom-5 right-5 bg-green-600 text-white text-sm px-4 py-2 rounded-lg shadow-xl z-[130]"
            >
              {success}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </AnimatePresence>
  );
};

export default MeetingSettingsModal;
