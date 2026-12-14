"use client";

/* Brand Kit 的 Share 弹窗：照产品里现有的 Share「Untitled」弹窗——
   Add people(输入搜团队成员)、People with access、General access(Restricted / Anyone at 团队)、底部说明 + Copy link。
   只在团队空间里、自己的个人 Kit 上出现。 */

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Link2, Lock, Users, X } from "lucide-react";

export type KitShare = { people: string[]; org: boolean };
export type SharePerson = { id: string; name: string; email: string; color: string };

function Avatar({ p }: { p: SharePerson }) {
  return (
    <span className="flex size-9 shrink-0 items-center justify-center rounded-full text-[14px] font-semibold text-white" style={{ backgroundColor: p.color }}>
      {p.name[0]}
    </span>
  );
}

export function ShareKitModal({
  kitName,
  wsName,
  me,
  members,
  value,
  onChange,
  onCopy,
  onClose,
}: {
  kitName: string;
  wsName: string;
  me: SharePerson;
  /** 团队里除自己以外的成员 */
  members: SharePerson[];
  value: KitShare;
  onChange: (v: KitShare) => void;
  onCopy: () => void;
  onClose: () => void;
}) {
  const [q, setQ] = useState("");
  const [focus, setFocus] = useState(false);
  const [accessOpen, setAccessOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const accessRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const off = (e: PointerEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setFocus(false);
      if (!accessRef.current?.contains(e.target as Node)) setAccessOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("pointerdown", off);
    window.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", off);
      window.removeEventListener("keydown", esc);
    };
  }, [onClose]);

  const added = value.people.map((id) => members.find((m) => m.id === id)).filter((m): m is SharePerson => !!m);
  const term = q.trim().toLowerCase();
  const matches = members.filter((m) => !value.people.includes(m.id) && (!term || m.name.toLowerCase().includes(term) || m.email.toLowerCase().includes(term)));
  const add = (id: string) => {
    onChange({ ...value, people: [...value.people, id] });
    setQ("");
  };

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#250B03]/25" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-label={`Share ${kitName}`} className="w-[440px] rounded-2xl bg-white shadow-[0_24px_64px_rgba(37,11,3,0.18)]">
        <div className="flex items-start gap-3 px-6 pt-6">
          <h2 className="flex-1 truncate text-[18px] leading-6 font-bold text-[#250B03]">Share “{kitName}”</h2>
          <button type="button" title="Close" onClick={onClose} className="-mt-1 -mr-2 flex size-8 items-center justify-center rounded-md text-[#6F6C6C] hover:bg-[#F5F5F5] hover:text-[#250B03]">
            <X size={16} />
          </button>
        </div>

        <div className="px-6 pt-4 pb-5">
          {/* 加人：输入框，下面浮出团队成员 */}
          <div ref={boxRef} className="relative">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onFocus={() => setFocus(true)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && matches[0]) add(matches[0].id);
              }}
              placeholder="Add people"
              className="h-10 w-full rounded-lg border border-[#E8E8E8] bg-white px-3 text-[14px] text-[#250B03] outline-none placeholder:text-[#9E9E9E] focus:border-[#FF5E1A] focus:ring-[3px] focus:ring-[#FF5E1A]/12"
            />
            {focus && matches.length ? (
              <div className="absolute top-[calc(100%+6px)] right-0 left-0 z-10 max-h-[232px] overflow-y-auto rounded-xl bg-white p-1.5 shadow-[0_12px_32px_rgba(37,11,3,0.14),0_0_0_1px_rgba(37,11,3,0.06)]">
                {matches.map((m) => (
                  <button key={m.id} type="button" onClick={() => add(m.id)} className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left hover:bg-[#F5F5F5]">
                    <Avatar p={m} />
                    <span className="min-w-0">
                      <span className="block truncate text-[14px] font-semibold text-[#250B03]">{m.name}</span>
                      <span className="block truncate text-[12px] text-[#6F6C6C]">{m.email}</span>
                    </span>
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="mt-5 text-[13px] font-semibold text-[#6F6C6C]">People with access</div>
          <ul className="mt-2 flex flex-col gap-3">
            <li className="flex items-center gap-3">
              <Avatar p={me} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] font-semibold text-[#250B03]">
                  {me.name} <span className="font-normal text-[#6F6C6C]">(you)</span>
                </span>
                <span className="block truncate text-[12px] text-[#6F6C6C]">{me.email}</span>
              </span>
              <span className="text-[13px] text-[#9E9E9E]">Owner</span>
            </li>
            {added.map((m) => (
              <li key={m.id} className="group flex items-center gap-3">
                <Avatar p={m} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-semibold text-[#250B03]">{m.name}</span>
                  <span className="block truncate text-[12px] text-[#6F6C6C]">{m.email}</span>
                </span>
                <span className="text-[13px] text-[#6F6C6C]">Can use</span>
                <button
                  type="button"
                  title={`Remove ${m.name}`}
                  onClick={() => onChange({ ...value, people: value.people.filter((x) => x !== m.id) })}
                  className="flex size-7 items-center justify-center rounded-md text-[#9E9E9E] hover:bg-[#F5F5F5] hover:text-[#250B03]"
                >
                  <X size={14} />
                </button>
              </li>
            ))}
          </ul>

          <div className="mt-5 text-[13px] font-semibold text-[#6F6C6C]">General access</div>
          <div className="mt-2 flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-full bg-[#F5F5F5] text-[#250B03]">{value.org ? <Users size={16} /> : <Lock size={16} />}</span>
            <div ref={accessRef} className="relative">
              <button type="button" onClick={() => setAccessOpen((o) => !o)} aria-expanded={accessOpen} className="flex h-8 items-center gap-1 rounded-md pr-1.5 pl-1 text-[14px] font-semibold text-[#250B03] hover:bg-[#F5F5F5]">
                {value.org ? `Anyone at ${wsName}` : "Restricted"}
                <ChevronDown size={14} />
              </button>
              {accessOpen ? (
                <div className="absolute top-[calc(100%+4px)] left-0 z-10 w-[240px] rounded-xl bg-white p-1.5 shadow-[0_12px_32px_rgba(37,11,3,0.14),0_0_0_1px_rgba(37,11,3,0.06)]">
                  {[
                    { org: false, label: "Restricted" },
                    { org: true, label: `Anyone at ${wsName}` },
                  ].map((o) => (
                    <button
                      key={o.label}
                      type="button"
                      onClick={() => {
                        onChange({ ...value, org: o.org });
                        setAccessOpen(false);
                      }}
                      className="flex h-9 w-full items-center gap-2 rounded-lg px-2.5 text-left text-[14px] text-[#250B03] hover:bg-[#F5F5F5]"
                    >
                      <span className="flex-1 truncate">{o.label}</span>
                      {value.org === o.org ? <Check size={14} className="text-[#FF5E1A]" /> : null}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 border-t border-[#F0F0F0] px-6 py-4">
          <p className="flex-1 text-[13px] leading-5 text-[#6F6C6C]">
            {value.org ? `Anyone at ${wsName} can find and use this Brand Kit` : "Only people with access can use this Brand Kit"}
          </p>
          <button type="button" onClick={onCopy} className="flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-[#E8E8E8] px-4 text-[14px] font-semibold text-[#250B03] hover:bg-[#F5F5F5]">
            <Link2 size={15} />
            Copy link
          </button>
        </div>
      </div>
    </div>
  );
}
