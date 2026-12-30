"use client";

import { useState } from "react";
import {
  AnimatedNumber,
  Button,
  Card,
  CheckItem,
  Checkbox,
  Chip,
  EmptyState,
  IconBaby,
  IconBack,
  IconBook,
  IconCart,
  IconCategory,
  IconCheck,
  IconChef,
  IconClose,
  IconCopy,
  IconFlame,
  IconFolder,
  IconHeart,
  IconLeaf,
  IconLock,
  IconMenu,
  IconMinus,
  IconMore,
  IconPan,
  IconPlus,
  IconSearch,
  IconSettings,
  IconStar,
  IconStarFilled,
  IconStore,
  IconSwap,
  IconTimer,
  IconUnlock,
  IconWarning,
  IconWhatsapp,
  IconButton,
  InlineMessage,
  Logo,
  MacroBar,
  NavBar,
  NumberField,
  Pill,
  ProgressBar,
  RecipeMedia,
  RoleTag,
  RupiahSlider,
  SearchField,
  SegmentedControl,
  SelectField,
  Skeleton,
  Stepper,
  Tabs,
  TextArea,
  TextField,
  TimerDisplay,
  ToddlerBadge,
  IngredientIcon,
} from "@/components/ui";
import {
  DISH_KINDS,
  DishIllustration,
  EMPTY_KINDS,
  EmptyIllustration,
  KitchenScene,
  MiniRantang,
  ORNAMENT_KINDS,
  Ornament,
  RANTANG_LOADER_STEPS,
  RantangLoader,
} from "@/components/illustrations";
import { AmbientSky, Pop, SKY_PHASES, StepTransition, SwapFlash, type SkyPhase } from "@/components/motion";
import { EQUIPMENT_LABELS, INGREDIENT_CATEGORIES, type Equipment } from "@/lib/constants";
import { formatRupiah } from "@/lib/format";

const ICONS = {
  IconMenu, IconCart, IconPan, IconBook, IconMore, IconSettings, IconFolder, IconSwap, IconLock, IconUnlock,
  IconTimer, IconStar, IconStarFilled, IconHeart, IconCheck, IconPlus, IconMinus, IconBack, IconClose, IconSearch,
  IconCopy, IconWhatsapp, IconFlame, IconBaby, IconWarning, IconChef, IconLeaf, IconStore,
};

const NAV = [
  { href: "/", label: "Menu minggu ini", short: "Menu", icon: <IconMenu size={22} /> },
  { href: "/belanja", label: "Daftar belanja", short: "Belanja", icon: <IconCart size={22} /> },
  { href: "/masak-apa", label: "Masak apa?", short: "Masak apa", icon: <IconPan size={22} /> },
  { href: "/resep", label: "Resep", short: "Resep", icon: <IconBook size={22} /> },
  { href: "/pengaturan", label: "Lainnya", short: "Lainnya", icon: <IconMore size={22} /> },
];

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="space-y-4 border-t border-line pt-6">
      <h2 id={`${id}-h`} className="font-heading text-title-md">{title}</h2>
      {children}
    </section>
  );
}

export function Gallery() {
  const [chip, setChip] = useState(true);
  const [portions, setPortions] = useState(2.25);
  const [style, setStyle] = useState("lauk_sayur");
  const [tab, setTab] = useState("bahan");
  const [budget, setBudget] = useState(500_000);
  const [checked, setChecked] = useState(false);
  const [step, setStep] = useState(3);
  const [equipment, setEquipment] = useState<Equipment[]>(["kompor", "rice_cooker", "wajan"]);
  const [swapKey, setSwapKey] = useState(0);
  const [wizard, setWizard] = useState(1);
  const [locked, setLocked] = useState(false);
  const [noMsg, setNoMsg] = useState(true);
  const [skyPhase, setSkyPhase] = useState<SkyPhase>("sore");
  const [skyPaused, setSkyPaused] = useState(false);

  return (
    <main className="mx-auto max-w-6xl space-y-10 p-4 md:p-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <Logo variant="full" size={40} />
        <p className="text-ink-muted">Galeri design system (khusus development)</p>
      </header>

      <Section id="tombol" title="Tombol & kontrol">
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" icon={<IconChef size={20} />}>Mulai masak</Button>
          <Button variant="secondary" icon={<IconWhatsapp size={18} />}>Salin untuk WhatsApp</Button>
          <Button variant="ghost">Nanti saja</Button>
          <Button variant="danger">Hapus</Button>
          <Button variant="primary" loading>Menyimpan</Button>
          <Button variant="primary" disabled>Nonaktif</Button>
          <Button variant="primary" size="sm">Kecil</Button>
          <Button variant="primary" size="lg">Besar</Button>
          <IconButton label="Tukar masakan" icon={<IconSwap size={20} />} variant="secondary" onClick={() => setSwapKey((k) => k + 1)} />
          <IconButton label={locked ? "Buka kunci" : "Kunci"} icon={locked ? <IconLock size={20} /> : <IconUnlock size={20} />} pressed={locked} onClick={() => setLocked(!locked)} />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Chip pressed={chip} onPressedChange={setChip} icon={<IngredientIcon slug="telur" icon="🥚" category="protein" size={20} />}>Telur ayam</Chip>
          <Chip pressed={!chip} onPressedChange={(v) => setChip(!v)} icon={<IngredientIcon slug="ayam" icon="🍗" category="protein" size={20} />}>Ayam potong</Chip>
          <Stepper label="Porsi" value={portions} onChange={setPortions} min={0.25} max={12} step={0.25} format={(n) => `${n} porsi`} />
        </div>
        <SegmentedControl label="Susunan menu" value={style} onChange={setStyle} options={[{ value: "lauk_sayur", label: "Lauk + sayur" }, { value: "satu", label: "Satu menu praktis" }]} />
        <Tabs label="Detail resep" value={tab} onChange={setTab} items={[{ id: "bahan", label: "Bahan" }, { id: "langkah", label: "Langkah" }]} />
        <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="text-ink-muted">Panel: {tab}</div>
        <RupiahSlider label="Budget belanja seminggu" value={budget} onChange={setBudget} min={100_000} max={1_500_000} step={10_000} hint="Geser atau ketik" />
        <p className="text-title-sm">Perkiraan: <AnimatedNumber value={budget} format={formatRupiah} /></p>
        <div className="max-w-md space-y-1">
          <Checkbox checked={noMsg} onCheckedChange={setNoMsg} label="Tanpa MSG / penyedap" hint="Sisihkan porsi si kecil sebelum penyedap masuk." />
          <Checkbox checked={false} onCheckedChange={() => {}} label="Tanpa cabai / pedas" />
          <Checkbox checked disabled onCheckedChange={() => {}} label="Aturan terkunci (nonaktif)" />
        </div>
      </Section>

      <Section id="langit" title="Langit dapur & kartu kaca">
        <div className="flex flex-wrap items-center gap-4">
          <SegmentedControl<SkyPhase> label="Fase langit dapur" value={skyPhase} onChange={setSkyPhase} options={SKY_PHASES.map((p) => ({ value: p, label: p }))} />
          <Checkbox checked={skyPaused} onCheckedChange={setSkyPaused} label="Jeda animasi langit" className="w-auto" />
        </div>
        <div data-sky={skyPhase} className="relative isolate h-64 overflow-hidden rounded-lg border border-line-strong">
          <AmbientSky phase={skyPhase} paused={skyPaused} className="absolute z-0" />
          <div className="relative z-10 flex h-full flex-col justify-between p-4">
            <p className="font-heading text-title-lg font-bold text-on-sky">Hari ini</p>
            <Card className="surface-glass w-full max-w-sm space-y-1">
              <p className="font-heading text-title-sm text-ink">Masak apa sekarang?</p>
              <p className="text-sm text-ink-muted">Kartu kaca tetap terbaca di pagi, siang, sore, dan malam.</p>
            </Card>
          </div>
        </div>
        <div className="grid items-start gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
          <RecipeMedia variant="card" illustration="kuah" photo={{ src: "/icons/icon-512.png", alt: "Contoh foto", credit: { author: "Contoh", licence: "Contoh" } }} />
          <RecipeMedia variant="hero" illustration="goreng" />
          <RecipeMedia variant="thumb" className="h-16 w-16" illustration="sup" />
        </div>
      </Section>

      <Section id="isian" title="Isian formulir">
        <div className="grid gap-4 md:grid-cols-2">
          <TextField label="Nama toko" placeholder="Misal: Warung sebelah" hint="Muncul di daftar belanja" />
          <TextField label="Nama toko (error)" defaultValue="" error="Nama toko wajib diisi" />
          <NumberField label="Harga per kemasan" prefix="Rp" inputMode="numeric" defaultValue={12500} />
          <SelectField label="Kategori" placeholder="Pilih kategori…" options={INGREDIENT_CATEGORIES.map((c) => ({ value: c, label: c }))} />
          <SearchField label="Cari resep" placeholder="Cari soto, tempe…" />
          <TextArea label="Catatan versi si kecil" rows={3} />
        </div>
      </Section>

      <Section id="tampilan" title="Kartu, pill, lencana">
        <div className="flex flex-wrap items-center gap-3">
          <Pill tone="success">Hemat Rp45.000</Pill>
          <Pill tone="danger">Lebih Rp20.000</Pill>
          <Pill tone="warning">Perlu diperbarui</Pill>
          <Pill tone="neutral">18 bahan</Pill>
          <Pill tone="info">Perkiraan</Pill>
          <ToddlerBadge status="aman" />
          <ToddlerBadge status="sesuaikan" />
          <ToddlerBadge status="tidak" />
          <ToddlerBadge status="sesuaikan" compact />
          <RoleTag role="lauk" />
          <RoleTag role="sayur" />
          <RoleTag role="lengkap" />
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <Card as="article" interactive className="flex items-center gap-4 p-4">
            <DishIllustration kind="kuah" size={72} />
            <div><p className="font-heading text-title-sm">Sop ayam sayur</p><p className="text-ink-muted">45 menit · 280 kkal</p></div>
          </Card>
          <Card tone="accent" className="p-4">Kartu aksen</Card>
          <Card tone="muted" className="p-4">Kartu muted</Card>
        </div>
        <ProgressBar value={4} max={12} label="Langkah 4 dari 12" />
        <MacroBar protein={28} carbs={42} fat={14} showLegend />
        <div className="grid gap-4 md:grid-cols-2">
          <TimerDisplay secondsLeft={312} totalSeconds={600} running done={false} />
          <TimerDisplay secondsLeft={0} totalSeconds={600} running={false} done />
        </div>
        <div className="max-w-md">
          <CheckItem checked={checked} onCheckedChange={setChecked} icon={<IngredientIcon slug="kangkung" icon="🥬" category="sayur" />} label="Kangkung" meta="2 × 1 ikat · Rp8.000" />
          <CheckItem checked onCheckedChange={() => {}} icon={<IngredientIcon slug="bawang-merah" icon="🧅" category="bumbu" />} label="Bawang merah" meta="1/4 kg · Rp10.000" />
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <InlineMessage tone="info">Ikuti saran dokter anak atau tenaga kesehatan untuk kebutuhan gizi si kecil.</InlineMessage>
          <InlineMessage tone="warning">Pisahkan porsi si kecil sebelum sambal dimasukkan.</InlineMessage>
          <InlineMessage tone="success">Tersimpan!</InlineMessage>
          <InlineMessage tone="danger">Gagal menyimpan, coba lagi.</InlineMessage>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <Skeleton variant="line" />
          <Skeleton variant="card" />
          <Skeleton variant="dish-row" />
        </div>
      </Section>

      <Section id="navigasi" title="Navigasi">
        <div className="grid gap-4 md:grid-cols-[auto_auto_1fr]">
          <div className="w-24 rounded-lg border border-line"><NavBar items={NAV} activeHref="/belanja" variant="rail" /></div>
          <div className="w-60 rounded-lg border border-line"><NavBar items={NAV} activeHref="/" variant="sidebar" /></div>
          <div className="self-end rounded-lg border border-line"><NavBar items={NAV} activeHref="/resep" variant="bottom" /></div>
        </div>
      </Section>

      <Section id="ikon" title="Ikon">
        <ul className="grid grid-cols-4 gap-3 sm:grid-cols-7">
          {Object.entries(ICONS).map(([name, Icon]) => (
            <li key={name} className="flex flex-col items-center gap-1 text-xs text-ink-muted"><Icon size={24} className="text-ink" />{name.replace("Icon", "")}</li>
          ))}
          {INGREDIENT_CATEGORIES.map((c) => (
            <li key={c} className="flex flex-col items-center gap-1 text-xs text-ink-muted"><IconCategory category={c} size={24} className="text-accent" />{c}</li>
          ))}
        </ul>
      </Section>

      <Section id="loader" title="Loader rantang">
        <div className="flex flex-wrap items-end gap-6">
          {[0, 1, 2, 3, 4, 5].map((s) => (
            <div key={s} className="text-center"><RantangLoader step={s} size="md" label={RANTANG_LOADER_STEPS[Math.min(s, 4)]} /><p className="text-xs">step {s}</p></div>
          ))}
        </div>
        <div className="flex items-center gap-4">
          <RantangLoader step={step} size="lg" label={RANTANG_LOADER_STEPS[Math.min(step, 4)]} />
          <Button variant="secondary" onClick={() => setStep((s) => (s + 1) % 6)}>Langkah berikutnya ({step})</Button>
          <MiniRantang size={20} label="Memuat" className="text-accent" />
          <MiniRantang size={40} label="Memuat" />
        </div>
      </Section>

      <Section id="dapur" title="Dapur (onboarding langkah 5)">
        <KitchenScene selected={equipment} onToggle={(e) => setEquipment(equipment.includes(e) ? equipment.filter((x) => x !== e) : [...equipment, e])} labels={EQUIPMENT_LABELS} />
      </Section>

      <Section id="masakan" title="Ilustrasi masakan">
        <ul className="grid grid-cols-3 gap-4 sm:grid-cols-6">
          {DISH_KINDS.map((k) => <li key={k} className="text-center text-xs"><DishIllustration kind={k} size={88} />{k}</li>)}
        </ul>
      </Section>

      <Section id="kosong" title="Empty & error">
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {EMPTY_KINDS.map((k) => <li key={k} className="text-center text-xs"><EmptyIllustration kind={k} size={140} />{k}</li>)}
        </ul>
        <EmptyState illustration={<EmptyIllustration kind="menu" />} title="Belum ada menu minggu ini" description="Yuk susun menu dulu biar belanja dan masak lebih tenang." action={<Button variant="primary">Susun menu sekarang</Button>} />
        <div className="flex flex-wrap items-center gap-6">
          {ORNAMENT_KINDS.map((k) => <Ornament key={k} kind={k} />)}
        </div>
      </Section>

      <Section id="gerak" title="Gerak">
        <div className="flex flex-wrap items-center gap-4">
          <Pop active={chip}><Card className="p-4">Pop: {chip ? "aktif" : "tidak"}</Card></Pop>
          <SwapFlash swapKey={swapKey}><Card className="p-4">SwapFlash #{swapKey}</Card></SwapFlash>
          <Button variant="secondary" onClick={() => setSwapKey((k) => k + 1)}>Tukar</Button>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="ghost" onClick={() => setWizard((w) => Math.max(1, w - 1))}>Kembali</Button>
          <Button variant="secondary" onClick={() => setWizard((w) => w + 1)}>Lanjut</Button>
        </div>
        <StepTransition stepKey={wizard} direction={1}><Card className="p-6">Langkah onboarding {wizard}</Card></StepTransition>
      </Section>
    </main>
  );
}
