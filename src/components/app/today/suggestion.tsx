"use client";

import Link from "next/link";
import { useState } from "react";
import { toDishKind } from "@/components/app/recipe/dish-kind";
import { RecipeMedia } from "@/components/ui/recipe-media";
import { TODDLER_DISCLAIMER } from "@/lib/constants";
import { formatMinutes } from "@/lib/format";
import { joinNames, type Audience } from "@/lib/home";
import { recipePhoto } from "@/lib/recipe-photo";
import type { HomeDish } from "@/server/home-service";

export interface SuggestionProps {
  /** The meal this is about; null when every meal of the day is resolved. */
  when: { label: string; time: string; snackFor: string | null } | null;
  /** Audiences that eat at this meal. */
  audiences: Audience[];
  /** Those whose meal is still open. */
  openKeys: string[];
  audience: Audience | null;
  onAudience: (key: string) => void;
  dish: HomeDish | null;
  options: HomeDish[];
  onDish: (id: number) => void;
  /** This dish is on the menu for this meal and audience. */
  planned: boolean;
  pending: boolean;
  onChoose: () => void;
  onCancel: () => void;
  cookHref: string | null;
  /** Masak apa for the same meal and audience. */
  allHref: string;
  toddlerName: string;
}

/** One dish at a time: big photo, who it is for, what is at home, and "Masak ini" / "Saran lain". */
export function Suggestion(p: SuggestionProps) {
  const { when, dish, audience, options } = p;

  const who = audience && p.audiences.length > 1 && (
    <fieldset className="depan-siapa">
      <legend className="sr-only">Untuk siapa</legend>
      {p.audiences.map((a) => (
        <label key={a.key}>
          <input type="radio" name="untuk-siapa" value={a.key} checked={a.key === audience.key} disabled={!p.openKeys.includes(a.key)} onChange={() => p.onAudience(a.key)} />
          <span>{a.label}</span>
        </label>
      ))}
    </fieldset>
  );

  if (!when || !audience || !dish) {
    return (
      <section className="depan-saran depan-saran-kosong" aria-label="Saran masakan">
        <div className="depan-isi">
          {who}
          <h2 id="nama-saran" tabIndex={-1} className="depan-nama">
            {when && audience ? "Belum ada saran yang pas" : "Menu hari ini sudah beres"}
          </h2>
          <p className="depan-fakta">
            {when && audience ? "Coba longgarkan pilihan atau tambah resep." : "Semua waktu makan sudah dicatat. Mau cari ide lain?"}
          </p>
          <div className="depan-aksi">
            <Link href={p.allHref} className="depan-btn depan-btn-utama">
              Buka Masak apa
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const next = () => p.onDish(options[(options.findIndex((o) => o.id === dish.id) + 1) % options.length].id);
  const forToddler = audience.groups.includes("kecil");

  return (
    <section className="depan-saran" aria-label="Saran masakan">
      <DishPhoto dish={dish}>
        {who}
      </DishPhoto>

      <div className="depan-isi">
        <p className="depan-kapan">
          {when.label}
          {when.snackFor ? ` ${when.snackFor.charAt(0).toLowerCase()}${when.snackFor.slice(1)}` : ""}, {when.time.replace(":", ".")}
        </p>
        <h2 id="nama-saran" tabIndex={-1} className="depan-nama">
          <Link href={`/resep/${dish.id}`}>{dish.name}</Link>
        </h2>
        <p className="depan-fakta">
          {formatMinutes(dish.minutes)}, {dish.calories} kkal per porsi
        </p>
        <Stock dish={dish} />

        <div className="depan-aksi">
          {p.planned && p.cookHref && (
            <Link href={p.cookHref} className="depan-btn depan-btn-utama depan-btn-penuh">
              Mulai masak
            </Link>
          )}
          {p.planned ? (
            <button type="button" className="depan-btn depan-btn-jadi" disabled={p.pending} onClick={p.onCancel}>
              Batal pilih
            </button>
          ) : (
            <button type="button" className="depan-btn depan-btn-utama" disabled={p.pending} onClick={p.onChoose}>
              Masak ini
            </button>
          )}
          <button type="button" className="depan-btn depan-btn-kedua" disabled={options.length < 2} onClick={next}>
            Saran lain
          </button>
        </div>

        {forToddler && (
          <div className="depan-kecil">
            <h3>Untuk {p.toddlerName.charAt(0).toLowerCase() + p.toddlerName.slice(1)}</h3>
            <p>{dish.toddlerAdvice.length > 0 ? dish.toddlerAdvice.join(" ") : "Tidak ada catatan khusus di resep ini."}</p>
            <p className="depan-kecil-catatan">{TODDLER_DISCLAIMER}</p>
          </div>
        )}

        <details className="depan-rinci">
          <summary>{dish.ingredients.length} bahan</summary>
          <ul>
            {dish.ingredients.map((i, n) => (
              <li key={n} data-state={i.state}>
                {i.name}
                {i.state === "kurang" ? " (beli)" : i.state === "cek" ? " (cek dulu)" : i.state === "opsional" ? " (boleh dilewati)" : ""}
              </li>
            ))}
          </ul>
        </details>

        <div className="depan-lain" role="group" aria-label="Pilihan saran">
          {options.map((o) => (
            <button key={o.id} type="button" aria-pressed={o.id === dish.id} onClick={() => p.onDish(o.id)}>
              <RecipeMedia variant="card" creditPlacement="caption" photo={withoutCredit(o)} illustration={toDishKind(o.illustration)} fallbackSize={64} />
              <span>{o.name}</span>
            </button>
          ))}
        </div>
        <Link href={p.allHref} className="depan-semua">
          Atur waktu dan lihat semua ide
        </Link>
      </div>
    </section>
  );
}

/** Small tiles have no room for the credit; it shows on the big photo. */
function withoutCredit(dish: HomeDish) {
  const photo = recipePhoto(dish);
  return photo ? { src: photo.src, alt: "" } : undefined;
}

/** The big photo; a new dish slides in over the previous one. */
function DishPhoto({ dish, children }: { dish: HomeDish; children: React.ReactNode }) {
  const [shown, setShown] = useState<{ now: HomeDish; before: HomeDish | null }>({ now: dish, before: null });
  if (shown.now.id !== dish.id) setShown({ now: dish, before: shown.now });
  const layers = [shown.before, dish].filter((d, i, all): d is HomeDish => d != null && all.findIndex((x) => x?.id === d.id) === i);
  return (
    <div className="depan-foto">
      {layers.map((d) => {
        const old = d.id !== dish.id;
        return (
          <div key={d.id} className="depan-foto-lapis" data-masuk={(!old && shown.before != null) || undefined} aria-hidden={old || undefined} inert={old}>
            <RecipeMedia variant="card" priority photo={recipePhoto(d)} illustration={toDishKind(d.illustration)} fallbackSize={240} />
          </div>
        );
      })}
      {children}
    </div>
  );
}

function Stock({ dish }: { dish: HomeDish }) {
  const names = (state: string) => dish.ingredients.filter((i) => i.state === state).map((i) => i.name);
  const missing = names("kurang");
  const check = names("cek");
  return (
    <>
      <p className="depan-stok" data-kurang={missing.length > 0 || undefined}>
        {missing.length === 0 ? "Semua bahannya ada di catatan dapur" : missing.length < 3 ? `Tinggal beli ${joinNames(missing)}` : `Perlu beli ${missing.length} bahan`}
      </p>
      {check.length > 0 && (
        <p className="depan-cek">
          Cek dulu apa masih ada: {check.length <= 3 ? joinNames(check) : `${joinNames(check.slice(0, 2)).replace(" dan ", ", ")}, dan ${check.length - 2} lainnya`}.{" "}
          <Link href="/dapur">Isi dapur</Link>
        </p>
      )}
      {dish.missingEquipment.length > 0 && <p className="depan-cek">Butuh {joinNames(dish.missingEquipment)}.</p>}
    </>
  );
}
