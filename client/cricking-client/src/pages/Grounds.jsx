import { useState } from "react";
import { Link } from "react-router-dom";
import { useToast } from "../components/Toast";
import { Badge, Empty, PageHeader, SkeletonGrid, Spinner } from "../components/ui";
import api, { errorMessage } from "../lib/api";
import { useAuth } from "../lib/auth";
import { formatDate } from "../lib/cricket";
import useApi from "../lib/useApi";

const today = () => new Date().toISOString().slice(0, 10);

function BookingPanel({ ground }) {
  const toast = useToast();
  const { signedIn } = useAuth();
  const { data: bookings, loading, reload } = useApi(`/bookings/${ground._id}`, []);
  const [form, setForm] = useState({ date: today(), startTime: "07:00", endTime: "09:00" });
  const [busy, setBusy] = useState(false);
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const hours = form.startTime < form.endTime
    ? (Number(form.endTime.slice(0, 2)) * 60 + Number(form.endTime.slice(3)) - Number(form.startTime.slice(0, 2)) * 60 - Number(form.startTime.slice(3))) / 60
    : 0;

  async function book(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post("/bookings/create", { groundId: ground._id, ...form });
      toast.success(`Booked ${ground.name}, ${form.startTime}–${form.endTime}`);
      await reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-5 border-t border-white/[0.06] pt-5 animate-fade-up">
      {signedIn ? (
        <form onSubmit={book} className="grid grid-cols-3 gap-2">
          <div className="col-span-3">
            <label className="label" htmlFor={`d-${ground._id}`}>Date</label>
            <input id={`d-${ground._id}`} type="date" min={today()} className="input" value={form.date} onChange={set("date")} />
          </div>
          <div>
            <label className="label" htmlFor={`s-${ground._id}`}>From</label>
            <input id={`s-${ground._id}`} type="time" step="1800" className="input px-2" value={form.startTime} onChange={set("startTime")} />
          </div>
          <div>
            <label className="label" htmlFor={`e-${ground._id}`}>To</label>
            <input id={`e-${ground._id}`} type="time" step="1800" className="input px-2" value={form.endTime} onChange={set("endTime")} />
          </div>
          <button type="submit" className="btn-primary self-end" disabled={busy || hours <= 0}>{busy && <Spinner />} Book</button>
          <p className="num col-span-3 text-xs text-zinc-500">
            {hours > 0 ? `${hours} h · ₹${(hours * ground.pricePerHour).toLocaleString("en-IN")}` : "End time must be after start time"}
          </p>
        </form>
      ) : (
        <p className="text-sm text-zinc-400"><Link to="/login" className="text-pitch-400 hover:text-pitch-300">Sign in</Link> to book a slot.</p>
      )}

      <p className="label mt-5">Upcoming bookings</p>
      {loading ? (
        <p className="text-sm text-zinc-500">Loading…</p>
      ) : bookings.length ? (
        <ul className="space-y-1.5">
          {bookings.slice(0, 6).map((b) => (
            <li key={b._id} className="num flex justify-between rounded-lg bg-white/[0.03] px-3 py-2 text-xs text-zinc-300">
              <span>{formatDate(b.date)}</span>
              <span>{b.startTime}–{b.endTime}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-zinc-500">No upcoming bookings. Every slot is open.</p>
      )}
    </div>
  );
}

export default function Grounds() {
  const { data: grounds, loading, error, reload } = useApi("/grounds", []);
  const [openId, setOpenId] = useState(null);

  return (
    <div className="container-page py-12">
      <PageHeader eyebrow="Grounds" title="Find a turf" description="Check availability and book an hourly slot. Overlapping bookings are blocked." />

      {loading ? (
        <SkeletonGrid className="h-48" />
      ) : error ? (
        <Empty title="Couldn't load grounds" action={<button type="button" className="btn-secondary" onClick={reload}>Try again</button>}>{error}</Empty>
      ) : grounds.length === 0 ? (
        <Empty title="No grounds listed yet" />
      ) : (
        <div className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {grounds.map((g) => (
            <div key={g._id} className="card card-hover p-5 animate-fade-up">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-white">{g.name}</p>
                  <p className="mt-0.5 text-sm text-zinc-500">{g.location}</p>
                </div>
                <p className="num shrink-0 text-right">
                  <span className="text-lg font-bold text-white">₹{g.pricePerHour.toLocaleString("en-IN")}</span>
                  <span className="block text-[11px] text-zinc-500">per hour</span>
                </p>
              </div>
              {g.amenities?.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">{g.amenities.map((a) => <Badge key={a}>{a}</Badge>)}</div>
              )}
              <button
                type="button"
                className={`${openId === g._id ? "btn-ghost" : "btn-secondary"} mt-5 w-full`}
                aria-expanded={openId === g._id}
                onClick={() => setOpenId(openId === g._id ? null : g._id)}
              >
                {openId === g._id ? "Hide availability" : "Check availability"}
              </button>
              {openId === g._id && <BookingPanel ground={g} />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
