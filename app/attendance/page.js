"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import AppShell from "@/components/AppShell";
import Card from "@/components/Card";
import Table from "@/components/Table";
import attendanceData from "@/data/attendance.json";
import { useAuth } from "@/app/context/AuthContext";

const defaultTodayAction = {
  checkIn: "",
  checkOut: "",
  mode: "Office",
  checkInLocation: null,
  checkOutLocation: null,
};

function computeDuration(checkIn, checkOut) {
  if (!checkIn || !checkOut) return "0h 0m";
  const [inH, inM] = checkIn.split(":").map(Number);
  const [outH, outM] = checkOut.split(":").map(Number);
  const mins = outH * 60 + outM - (inH * 60 + inM);
  const hrs = Math.max(0, Math.floor(mins / 60));
  const rem = Math.max(0, mins % 60);
  return `${hrs}h ${rem}m`;
}

function getLocationLabel(coords) {
  if (!coords || coords.lat == null || coords.lng == null)
    return "Not captured";
  return `Lat: ${Number(coords.lat).toFixed(6)}, Lng: ${Number(coords.lng).toFixed(6)}`;
}

function getLogLocations(log) {
  if (!log?.location) {
    return { checkIn: null, checkOut: null, onsite: null };
  }

  if (
    Object.prototype.hasOwnProperty.call(log.location, "checkIn") ||
    Object.prototype.hasOwnProperty.call(log.location, "checkOut") ||
    Object.prototype.hasOwnProperty.call(log.location, "onsite")
  ) {
    return {
      checkIn: log.location.checkIn || null,
      checkOut: log.location.checkOut || null,
      onsite: log.location.onsite || null,
    };
  }

  return {
    checkIn: log.location,
    checkOut: null,
    onsite: log.onSiteImage?.location || null,
  };
}

function getCurrentBrowserLocation() {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !navigator.geolocation) {
      reject(new Error("Geolocation is not supported in this browser."));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: Number(position.coords.latitude.toFixed(6)),
          lng: Number(position.coords.longitude.toFixed(6)),
        });
      },
      () => reject(new Error("Please allow location access to continue.")),
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      },
    );
  });
}

export default function AttendancePage() {
  const { user, users } = useAuth();
  const [logs, setLogs] = useState(attendanceData);
  const [todayAction, setTodayAction] = useState(defaultTodayAction);
  const [captureState, setCaptureState] = useState("");
  const [actionError, setActionError] = useState("");
  const [onSiteImage, setOnSiteImage] = useState(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const videoRef = useRef(null);
  const cameraStreamRef = useRef(null);
  const today = new Date().toISOString().slice(0, 10);
  const [specialRequestForm, setSpecialRequestForm] = useState({
    type: "Early Log Off",
    date: today,
    fromTime: "",
    toTime: "",
    reason: "",
  });
  const [specialRequests, setSpecialRequests] = useState([]);
  const employeeUsers = users.filter((item) => item.role === "Employee");
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(
    employeeUsers[0]?.id ? String(employeeUsers[0].id) : "",
  );
  const [selectedMonth, setSelectedMonth] = useState(today.slice(0, 7));

  const myLogToday = logs.find(
    (item) => item.userId === user?.id && item.date === today,
  );
  const myLogs = logs
    .filter((item) => item.userId === user?.id)
    .slice()
    .reverse();
  const storedTodayLocations = getLogLocations(myLogToday);
  const currentLocations = {
    checkIn: todayAction.checkInLocation || storedTodayLocations.checkIn,
    checkOut: todayAction.checkOutLocation || storedTodayLocations.checkOut,
    onsite: onSiteImage?.location || storedTodayLocations.onsite,
  };
  const currentOnSiteImage = onSiteImage || myLogToday?.onSiteImage || null;
  const currentMode = todayAction.mode || myLogToday?.mode || "Office";

  const workingHours = useMemo(
    () =>
      computeDuration(
        todayAction.checkIn || myLogToday?.checkIn,
        todayAction.checkOut || myLogToday?.checkOut,
      ),
    [
      myLogToday?.checkIn,
      myLogToday?.checkOut,
      todayAction.checkIn,
      todayAction.checkOut,
    ],
  );

  const stopCameraStream = () => {
    if (cameraStreamRef.current) {
      cameraStreamRef.current.getTracks().forEach((track) => track.stop());
      cameraStreamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setCameraReady(false);
  };

  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, []);

  const doCheckIn = async (mode = "Office") => {
    if (todayAction.checkIn || myLogToday?.checkIn) return;

    setActionError("");
    setCaptureState("checkIn");

    try {
      const coords = await getCurrentBrowserLocation();
      const now = new Date();
      const time = now.toTimeString().slice(0, 5);

      setTodayAction((prev) => ({
        ...prev,
        checkIn: time,
        mode,
        checkInLocation: coords,
      }));
    } catch (error) {
      setActionError(error.message);
    } finally {
      setCaptureState("");
    }
  };

  const doCheckOut = async () => {
    if (
      !(todayAction.checkIn || myLogToday?.checkIn) ||
      todayAction.checkOut ||
      myLogToday?.checkOut
    )
      return;

    setActionError("");
    setCaptureState("checkOut");

    try {
      const coords = await getCurrentBrowserLocation();
      const now = new Date();
      const time = now.toTimeString().slice(0, 5);
      const checkIn = todayAction.checkIn || myLogToday?.checkIn;
      const checkInLocation =
        todayAction.checkInLocation || storedTodayLocations.checkIn;
      const [inH, inM] = checkIn.split(":").map(Number);
      const [outH, outM] = time.split(":").map(Number);
      const diffMins = outH * 60 + outM - (inH * 60 + inM);
      let status = "Present";

      if (inH >= 10 || diffMins < 360) status = "Half-day";
      else if (inH >= 9 && inM > 30) status = "Late";

      setTodayAction((prev) => ({
        ...prev,
        checkOut: time,
        checkOutLocation: coords,
      }));
      setLogs((prev) => [
        ...prev.filter(
          (item) => !(item.userId === user.id && item.date === today),
        ),
        {
          id: myLogToday?.id || Date.now(),
          userId: user.id,
          date: today,
          checkIn,
          checkOut: time,
          status,
          mode: todayAction.mode || myLogToday?.mode || "Office",
          location: {
            checkIn: checkInLocation || null,
            checkOut: coords,
            onsite: currentOnSiteImage?.location || null,
          },
          onSiteImage: currentOnSiteImage
            ? {
                name: currentOnSiteImage.name,
                preview: currentOnSiteImage.preview,
                location: currentOnSiteImage.location,
              }
            : null,
        },
      ]);
    } catch (error) {
      setActionError(error.message);
    } finally {
      setCaptureState("");
    }
  };

  const startLiveCamera = async () => {
    setActionError("");
    setCaptureState("onSiteImage");

    try {
      if (
        typeof window === "undefined" ||
        !navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia
      ) {
        throw new Error("Camera access is not supported in this browser.");
      }

      stopCameraStream();

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });

      cameraStreamRef.current = stream;
      setIsCameraOpen(true);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    } catch (error) {
      setIsCameraOpen(false);
      stopCameraStream();
      setActionError(error.message);
    } finally {
      setCaptureState("");
    }
  };

  const closeLiveCamera = () => {
    stopCameraStream();
    setIsCameraOpen(false);
  };

  const captureLiveImage = async () => {
    if (!videoRef.current || !cameraReady) return;

    setActionError("");
    setCaptureState("onSiteImage");

    try {
      const coords = await getCurrentBrowserLocation();
      const canvas = document.createElement("canvas");
      const width = videoRef.current.videoWidth || 1280;
      const height = videoRef.current.videoHeight || 720;

      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d");

      if (!context) {
        throw new Error("Unable to capture image from camera.");
      }

      context.drawImage(videoRef.current, 0, 0, width, height);
      const preview = canvas.toDataURL("image/jpeg", 0.92);

      setOnSiteImage({
        name: `onsite-${Date.now()}.jpg`,
        preview,
        location: coords,
      });
      closeLiveCamera();
    } catch (error) {
      setActionError(error.message);
    } finally {
      setCaptureState("");
    }
  };

  const columns = [
    { key: "date", label: "Date" },
    { key: "checkIn", label: "Check-in" },
    { key: "checkOut", label: "Check-out" },
    {
      key: "workingHours",
      label: "Working Hours",
      render: (row) => computeDuration(row.checkIn, row.checkOut),
    },
    { key: "status", label: "Status" },
    { key: "mode", label: "Mode" },
    {
      key: "location",
      label: "Coordinates",
      render: (row) => {
        const locations = getLogLocations(row);
        return (
          <div className="space-y-1 text-xs">
            <p>Login: {getLocationLabel(locations.checkIn)}</p>
            <p>Logout: {getLocationLabel(locations.checkOut)}</p>
          </div>
        );
      },
    },
    {
      key: "onSiteImage",
      label: "On-site Image",
      render: (row) => {
        const onsiteLocation = getLogLocations(row).onsite;

        if (row.onSiteImage?.preview) {
          return (
            <div className="space-y-2">
              <Image
                src={row.onSiteImage.preview}
                alt="On-site attendance proof"
                width={64}
                height={64}
                unoptimized
                className="h-16 w-16 rounded-lg object-cover ring-1 ring-slate-200"
              />
              <p className="text-xs text-slate-500">
                {getLocationLabel(onsiteLocation)}
              </p>
            </div>
          );
        }

        return (
          <span className="text-xs text-slate-500">
            {getLocationLabel(onsiteLocation)}
          </span>
        );
      },
    },
  ];

  const specialRequestColumns = [
    { key: "type", label: "Request Type" },
    { key: "date", label: "Date" },
    {
      key: "time",
      label: "Time Window",
      render: (row) => `${row.fromTime || "--"} - ${row.toTime || "--"}`,
    },
    { key: "reason", label: "Reason" },
    { key: "status", label: "Status" },
  ];

  const submitSpecialRequest = (event) => {
    event.preventDefault();
    setSpecialRequests((prev) => [
      {
        id: Date.now(),
        userId: user.id,
        type: specialRequestForm.type,
        date: specialRequestForm.date,
        fromTime: specialRequestForm.fromTime,
        toTime: specialRequestForm.toTime,
        reason: specialRequestForm.reason,
        status: "Pending",
      },
      ...prev,
    ]);
    setSpecialRequestForm({
      type: "Early Log Off",
      date: today,
      fromTime: "",
      toTime: "",
      reason: "",
    });
  };

  const selectedEmployee = users.find(
    (item) => String(item.id) === selectedEmployeeId,
  );
  const monthlyRecords = logs
    .filter(
      (item) =>
        String(item.userId) === selectedEmployeeId &&
        typeof item.date === "string" &&
        item.date.startsWith(selectedMonth),
    )
    .slice()
    .sort((a, b) => (a.date > b.date ? 1 : -1));

  const monthlySummary = {
    present: monthlyRecords.filter((item) => item.status === "Present").length,
    late: monthlyRecords.filter((item) => item.status === "Late").length,
    halfDay: monthlyRecords.filter((item) => item.status === "Half-day").length,
    absent: monthlyRecords.filter((item) => item.status === "Absent").length,
  };

  return (
    <AppShell title="Attendance">
      <div className="space-y-6">
        {user?.role === "Admin" ? (
          <>
            <Card title="Monthly Attendance Records">
              <div className="grid gap-3 md:grid-cols-3">
                <select
                  value={selectedEmployeeId}
                  onChange={(event) =>
                    setSelectedEmployeeId(event.target.value)
                  }
                  className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-blue-500"
                >
                  {employeeUsers.map((employee) => (
                    <option key={employee.id} value={String(employee.id)}>
                      {employee.name}
                    </option>
                  ))}
                </select>
                <input
                  type="month"
                  value={selectedMonth}
                  onChange={(event) => setSelectedMonth(event.target.value)}
                  className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-blue-500"
                />
                <div className="rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-600">
                  Viewing:{" "}
                  <span className="font-semibold text-slate-900">
                    {selectedEmployee?.name || "N/A"}
                  </span>
                </div>
              </div>
            </Card>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card title="Present">
                <p className="text-2xl font-bold text-emerald-600">
                  {monthlySummary.present}
                </p>
              </Card>
              <Card title="Late">
                <p className="text-2xl font-bold text-amber-600">
                  {monthlySummary.late}
                </p>
              </Card>
              <Card title="Half-day">
                <p className="text-2xl font-bold text-orange-600">
                  {monthlySummary.halfDay}
                </p>
              </Card>
              <Card title="Absent">
                <p className="text-2xl font-bold text-rose-600">
                  {monthlySummary.absent}
                </p>
              </Card>
            </div>

            <Card title="Selected Employee Attendance (Monthly)">
              <Table columns={columns} data={monthlyRecords} />
            </Card>
          </>
        ) : (
          <>
            <div className="grid gap-4 lg:grid-cols-3">
              <Card title="Attendance Login / Logout">
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => doCheckIn("Office")}
                    disabled={
                      captureState === "checkIn" ||
                      Boolean(todayAction.checkIn || myLogToday?.checkIn)
                    }
                    className="w-full rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
                  >
                    {captureState === "checkIn"
                      ? "Capturing login location..."
                      : "Login (Office)"}
                  </button>
                  <button
                    type="button"
                    onClick={() => doCheckIn("Remote")}
                    disabled={
                      captureState === "checkIn" ||
                      Boolean(todayAction.checkIn || myLogToday?.checkIn)
                    }
                    className="w-full rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {captureState === "checkIn"
                      ? "Capturing login location..."
                      : "Login (Remote)"}
                  </button>
                  <button
                    type="button"
                    onClick={doCheckOut}
                    disabled={
                      captureState === "checkOut" ||
                      !(todayAction.checkIn || myLogToday?.checkIn) ||
                      Boolean(todayAction.checkOut || myLogToday?.checkOut)
                    }
                    className="w-full rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {captureState === "checkOut"
                      ? "Capturing logout location..."
                      : "Logout"}
                  </button>
                  <div className="rounded-xl bg-slate-50 px-3 py-3 text-xs text-slate-600">
                    <p>Mode: {currentMode}</p>
                    <p className="mt-1">
                      Login coordinates:{" "}
                      {getLocationLabel(currentLocations.checkIn)}
                    </p>
                    <p className="mt-1">
                      Logout coordinates:{" "}
                      {getLocationLabel(currentLocations.checkOut)}
                    </p>
                  </div>
                </div>
              </Card>

              <Card title="On-site Image">
                <div className="space-y-3">
                  {isCameraOpen ? (
                    <div className="space-y-3 rounded-xl border border-slate-200 p-3">
                      <video
                        ref={videoRef}
                        autoPlay
                        muted
                        playsInline
                        onLoadedMetadata={() => setCameraReady(true)}
                        className="h-48 w-full rounded-xl bg-slate-950 object-cover"
                      />
                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={captureLiveImage}
                          disabled={
                            captureState === "onSiteImage" || !cameraReady
                          }
                          className="flex-1 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {captureState === "onSiteImage"
                            ? "Capturing live image..."
                            : "Capture Live Image"}
                        </button>
                        <button
                          type="button"
                          onClick={closeLiveCamera}
                          className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                        >
                          Close Camera
                        </button>
                      </div>
                      <p className="text-sm text-slate-500">
                        Capture the live camera image and attach current
                        latitude/longitude.
                      </p>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={startLiveCamera}
                      disabled={captureState === "onSiteImage"}
                      className="w-full rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {captureState === "onSiteImage"
                        ? "Opening camera..."
                        : "Open Live Camera"}
                    </button>
                  )}
                  {currentOnSiteImage ? (
                    <div className="space-y-3 rounded-xl border border-slate-200 p-3">
                      <Image
                        src={currentOnSiteImage.preview}
                        alt="On-site proof"
                        width={320}
                        height={128}
                        unoptimized
                        className="h-32 w-full rounded-xl object-cover"
                      />
                      <p className="text-sm font-medium text-slate-700">
                        {currentOnSiteImage.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {getLocationLabel(currentOnSiteImage.location)}
                      </p>
                      {!isCameraOpen ? (
                        <button
                          type="button"
                          onClick={startLiveCamera}
                          disabled={captureState === "onSiteImage"}
                          className="w-full rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          Retake Live Image
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </Card>

              <Card title="Today Summary">
                <p className="text-sm text-slate-500">Working hours</p>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {workingHours}
                </p>
                <p className="mt-3 text-sm text-slate-500">
                  Status:{" "}
                  <span className="font-semibold text-blue-600">
                    {myLogs[0]?.date === today
                      ? myLogs[0].status
                      : "Not marked"}
                  </span>
                </p>
                <p className="mt-3 text-sm text-slate-500">
                  Login location:{" "}
                  <span className="font-medium text-slate-700">
                    {getLocationLabel(currentLocations.checkIn)}
                  </span>
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Logout location:{" "}
                  <span className="font-medium text-slate-700">
                    {getLocationLabel(currentLocations.checkOut)}
                  </span>
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  On-site image:{" "}
                  <span className="font-medium text-slate-700">
                    {currentOnSiteImage ? "Attached" : "Not attached"}
                  </span>
                </p>
              </Card>
            </div>

            {actionError ? (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {actionError}
              </div>
            ) : null}

            <Card title="Apply: Early Log Off / Short Leave">
              <form
                onSubmit={submitSpecialRequest}
                className="grid gap-3 md:grid-cols-5"
              >
                <select
                  value={specialRequestForm.type}
                  onChange={(event) =>
                    setSpecialRequestForm((prev) => ({
                      ...prev,
                      type: event.target.value,
                    }))
                  }
                  className="rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                >
                  <option value="Early Log Off">Early Log Off</option>
                  <option value="Short Leave">Short Leave</option>
                </select>
                <input
                  type="date"
                  required
                  value={specialRequestForm.date}
                  onChange={(event) =>
                    setSpecialRequestForm((prev) => ({
                      ...prev,
                      date: event.target.value,
                    }))
                  }
                  className="rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
                <input
                  type="time"
                  required
                  value={specialRequestForm.fromTime}
                  onChange={(event) =>
                    setSpecialRequestForm((prev) => ({
                      ...prev,
                      fromTime: event.target.value,
                    }))
                  }
                  className="rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
                <input
                  type="time"
                  required
                  value={specialRequestForm.toTime}
                  onChange={(event) =>
                    setSpecialRequestForm((prev) => ({
                      ...prev,
                      toTime: event.target.value,
                    }))
                  }
                  className="rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
                >
                  Submit
                </button>
                <input
                  type="text"
                  required
                  value={specialRequestForm.reason}
                  onChange={(event) =>
                    setSpecialRequestForm((prev) => ({
                      ...prev,
                      reason: event.target.value,
                    }))
                  }
                  placeholder="Reason"
                  className="md:col-span-5 rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
              </form>
            </Card>

            <Card title="Early Log Off / Short Leave Requests">
              <Table
                columns={specialRequestColumns}
                data={specialRequests.filter(
                  (item) => item.userId === user?.id,
                )}
                emptyMessage="No requests submitted yet."
              />
            </Card>

            <Card title="Attendance History">
              <Table columns={columns} data={myLogs} />
            </Card>
          </>
        )}
      </div>
    </AppShell>
  );
}
