import {
  AlertCircle, AlignLeft, ArrowDown, ArrowDownAZ, ArrowLeftRight, ArrowRight, ArrowUp, Binary, Blend, Bot, Box, Braces,
  Brain, Calculator, Calendar, CalendarDays, CaseSensitive, Check, ChevronDown, ChevronRight, Clock, Code2, Coins,
  Contrast, Copy, Database, Dice5, Download, Eraser, File, FileImage, FileText, Fingerprint, FlaskConical,
  FlipHorizontal2, Gauge, GitCompare, Globe, Hash, Heart, HeartPulse, Home, Image as ImageIcon, Images, Info,
  KeyRound, Landmark, Link as LinkIcon, ListOrdered, Lock, Mail, Megaphone, Menu, Merge, Minimize2, Moon, PanelLeft,
  Percent, Pipette, PiggyBank, QrCode, Radio, Receipt, Regex, Repeat, Replace, RefreshCw, RotateCw, Ruler, Scaling,
  Scissors, Search, Share2, ShieldCheck, Shuffle, SlidersHorizontal, Smartphone, Sparkle, Sparkles, Split, Square,
  Sun, SwatchBook, Table, Tag, Tags, Thermometer, Timer, Trash2, TrendingUp, Type, Undo2, Upload, User, Weight, X, Zap,
  Palette,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

const icons: Record<string, LucideIcon> = {
  home: Home, pdf: FileText, image: ImageIcon, text: Type, calc: Calculator, ruler: Ruler, palette: Palette,
  code: Code2, sparkles: Sparkles, share: Share2, brain: Brain,
  merge: Merge, split: Split, compress: Minimize2, pdfimage: FileImage, imagepdf: Images, rotate: RotateCw,
  file: File, listordered: ListOrdered, filetext: FileText, resize: Scaling, convert: ArrowLeftRight,
  flip: FlipHorizontal2, sliders: SlidersHorizontal, binary: Binary, type: Type, case: CaseSensitive,
  eraser: Eraser, sort: ArrowDownAZ, undo: Undo2, replace: Replace, radio: Radio, repeat: Repeat,
  landmark: Landmark, trending: TrendingUp, coins: Coins, percent: Percent, piggy: PiggyBank, heart: HeartPulse,
  calendar: Calendar, calendardays: CalendarDays, receipt: Receipt, tag: Tag, weight: Weight,
  thermometer: Thermometer, square: Square, flask: FlaskConical, gauge: Gauge, timer: Timer, database: Database,
  contrast: Contrast, blend: Blend, swatch: SwatchBook, pipette: Pipette, box: Box, braces: Braces,
  link: LinkIcon, regex: Regex, key: KeyRound, clock: Clock, table: Table, diff: GitCompare, hash: Hash,
  qr: QrCode, lock: Lock, fingerprint: Fingerprint, alignleft: AlignLeft, dice: Dice5, shuffle: Shuffle,
  tags: Tags, bot: Bot, search: Search, megaphone: Megaphone, sparkle: Sparkle, scissors: Scissors,
  // UI
  menu: Menu, x: X, arrowright: ArrowRight, chevronright: ChevronRight, chevrondown: ChevronDown,
  upload: Upload, download: Download, check: Check, alert: AlertCircle, sun: Sun, moon: Moon,
  shield: ShieldCheck, globe: Globe, phone: Smartphone, zap: Zap, user: User, mail: Mail, copy: Copy,
  trash: Trash2, up: ArrowUp, down: ArrowDown, refresh: RefreshCw, panel: PanelLeft, info: Info, love: Heart,
};

export function Icon({
  name,
  size = 20,
  className,
  strokeWidth = 1.8,
}: {
  name: string;
  size?: number;
  className?: string;
  strokeWidth?: number;
}) {
  const Cmp = icons[name] ?? File;
  return <Cmp size={size} strokeWidth={strokeWidth} className={className} aria-hidden="true" focusable="false" />;
}
