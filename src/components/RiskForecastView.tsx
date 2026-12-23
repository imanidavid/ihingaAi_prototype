import React, { useMemo, useState } from 'react';
import {
  CloudRain,
  Sun,
  Thermometer,
  Calendar,
  Download,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Info,
  Check,
  X,
  AlertTriangle,
  ArrowRight,
  Sprout,
} from 'lucide-react';
import { CropAdvisory, AppRole, RiskLevel, OfficerActiveWarning, SectorRainForecast, ThresholdRuleItem } from '../types';
import {
  FORECAST_HORIZONS,
  CROP_HAZARDS,
  computeHazardCards,
  computeSeasonOnset,
  computeSectorDayGrid,
  rainThresholds,
  FORECAST_RISK_DAYS,
  forecastHeroImg,
  formatDayShort,
  computeForecastSkill,
  FORECAST_VS_OBSERVED,
  forecastDays,
  CROP_RISK_MODEL_LABEL,
  CropHazard,
  CropRiskMatrixRow,
  cropRiskChipText,
  RISK_LEVEL_COLORS,
  RISK_LEVEL_WEIGHT,
  MUSANZE_RECORD,
  RAINFALL_NORMAL_MM_PER_DAY,
  RAINFALL_NORMAL_MM_PER_MONTH_SEASON_CHART,
} from '../data/musanzeData';
import { PageHelp, Toast, ToastData, useDialog } from './a11y';
import { OFFICER_HELP } from './officer/officerHelp';

type HorizonType = '10d' | 'month' | 'season';

interface RiskForecastViewProps {
  role?: AppRole;
  onSelectAdvisory?: (advisory: CropAdvisory) => void;
  hideUserSectorChip?: boolean;
  onOpenWarning?: (warningId?: string) => void;
  activeWarnings?: OfficerActiveWarning[];
  /** Each sector's forecast risk (forecast series + the officer's threshold rules). */
  forecastRisk: Record<string, RiskLevel>;
  /** The signed-in farmer's sector ("Your sector" chip). */
  userSector?: string;
  /** Every sector's forecast and the officer's rules (cards and charts are computed from them). */
  rainForecasts: SectorRainForecast[];
  thresholdRules: ThresholdRuleItem[];
  /** Crop risk matrix from the crop risk model (farmer: their sector and crops; others: the district). */
  cropRisk: CropRiskMatrixRow[];
  /** Officer advice the viewer can open from a matrix cell (farmer: only advice visible to them). */
  advisories: CropAdvisory[];
}

export const RiskForecastView: React.FC<RiskForecastViewProps> = ({
  role = 'farmer',
  onSelectAdvisory,
  hideUserSectorChip = false,
  onOpenWarning,
  activeWarnings,
  forecastRisk,
  userSector,
  rainForecasts,
  thresholdRules,
  cropRisk,
  advisories,
}) => {
  const [horizon, setHorizon] = useState<HorizonType>('10d');
  // Farmers see their own sector; others pick a sector (the highest-risk one first)
  const defaultSector =
    userSector ||
    [...MUSANZE_RECORD.allSectors].sort(
      (a, b) => RISK_LEVEL_WEIGHT[forecastRisk[b] || 'Low'] - RISK_LEVEL_WEIGHT[forecastRisk[a] || 'Low']
    )[0];
  const [chartSector, setChartSector] = useState(defaultSector);
  const skill = useMemo(() => computeForecastSkill(FORECAST_VS_OBSERVED), []);
  const forecastSeries = useMemo(() => forecastDays(rainForecasts, chartSector), [rainForecasts, chartSector]);
  const hazardCards = useMemo(
    () => computeHazardCards(chartSector, thresholdRules, rainForecasts, horizon === '10d' ? 10 : 30),
    [chartSector, thresholdRules, rainForecasts, horizon]
  );
  const onset = useMemo(() => computeSeasonOnset(chartSector, thresholdRules, rainForecasts), [chartSector, thresholdRules, rainForecasts]);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [hoveredPointIndex, setHoveredPointIndex] = useState<number | null>(null);
  // Selected matrix cell: officers get the crop risk drawer, farmers a short "why" panel under the matrix
  const [selectedCell, setSelectedCell] = useState<{ crop: string; hazard: CropHazard } | null>(null);
  const selectedRow = selectedCell ? cropRisk.find((r) => r.crop === selectedCell.crop) : undefined;
  const selectedCellData = selectedRow && selectedCell ? selectedRow.cells[selectedCell.hazard] : undefined;
  const selectedHazardLabel = CROP_HAZARDS.find((h) => h.id === selectedCell?.hazard)?.label || '';
  const selectedWarning = selectedCellData?.warningId
    ? (activeWarnings || []).find((w) => w.id === selectedCellData.warningId)
    : undefined;
  const selectedAdvice = selectedCell
    ? advisories.find((a) => a.crop === selectedCell.crop && (!selectedCellData?.warningId || a.linkedWarningId === selectedCellData.warningId)) ||
      advisories.find((a) => a.crop === selectedCell.crop)
    : undefined;
  const isOfficer = role === 'officer';
  const cropDialogRef = useDialog<HTMLDivElement>(isOfficer && !!selectedCell && !!selectedCellData, () => setSelectedCell(null));
  // The officer's question: which sectors cross the rain rule in the next days, and when
  const grid = useMemo(() => computeSectorDayGrid(rainForecasts, thresholdRules, activeWarnings || []), [rainForecasts, thresholdRules, activeWarnings]);
  const alertRows = grid.filter((r) => r.peak !== 'Low');
  const unwarnedRows = alertRows.filter((r) => !r.warned);
  const [showLowRows, setShowLowRows] = useState(false);
  const shownRows = showLowRows || alertRows.length === 0 ? grid : alertRows;
  const rainRuleText = rainThresholds(thresholdRules)
    .map((t) => `${t.value} mm ${t.level}`)
    .join(' · ');

  const handleExportCsv = () => {
    setToast({ message: 'Forecast exported as a CSV file.' });
  };

  // Horizon Package from shared data module
  // 10-day and month charts read the forecast series in the store; the season chart stays monthly totals
  const basePkg = FORECAST_HORIZONS[horizon];
  const currentHorizonPkg =
    forecastSeries && forecastSeries.length > 0 && horizon !== 'season'
      ? { ...basePkg, chartData: horizon === '10d' ? forecastSeries.slice(0, 10) : forecastSeries }
      : basePkg;
  const maxScaleMm = horizon === 'season' ? 250 : 50;
  const yGridValues = horizon === 'season' ? [0, 50, 100, 150, 200, 250] : [0, 10, 20, 30, 40, 50];

  const activeChartData = currentHorizonPkg.chartData.map((d, i) => {
    return {
      day: d.day,
      date: d.fullDate,
      xLabel: horizon === 'season' ? d.day : `${d.day} ${d.fullDate.split(' ')[1] || ''}`.trim(),
      forecast: d.rainfallMm,
      rangeMin: Math.max(0, Math.round(d.rainfallMm * 0.7)),
      rangeMax: Math.round(d.rainfallMm * 1.25),
      // Flat seasonal average from musanzeData (never follows forecast shape)
      normal: horizon === 'season' ? RAINFALL_NORMAL_MM_PER_MONTH_SEASON_CHART : RAINFALL_NORMAL_MM_PER_DAY,
      isPeak: d.isPeak,
    };
  });

  // Chart coordinates
  const svgWidth = 860;
  const svgHeight = 240;
  const padLeft = 44;
  const padRight = 32;
  const padTop = 38;
  const padBottom = 34;

  const chartInnerW = svgWidth - padLeft - padRight;
  const chartInnerH = svgHeight - padTop - padBottom;

  const chartPoints = activeChartData.map((d, i) => {
    const x = padLeft + (i / (activeChartData.length - 1)) * chartInnerW;
    const yForecast = padTop + chartInnerH - (Math.min(d.forecast, maxScaleMm) / maxScaleMm) * chartInnerH;
    const yMin = padTop + chartInnerH - (Math.min(d.rangeMin, maxScaleMm) / maxScaleMm) * chartInnerH;
    const yMax = padTop + chartInnerH - (Math.min(d.rangeMax, maxScaleMm) / maxScaleMm) * chartInnerH;
    const yNormal = padTop + chartInnerH - (Math.min(d.normal, maxScaleMm) / maxScaleMm) * chartInnerH;
    return { ...d, index: i, x, yForecast, yMin, yMax, yNormal };
  });

  // Build forecast smooth curve
  const forecastPath = chartPoints.reduce((acc, pt, i, arr) => {
    if (i === 0) return `M ${pt.x},${pt.yForecast}`;
    const prev = arr[i - 1];
    const midX = (prev.x + pt.x) / 2;
    return `${acc} C ${midX},${prev.yForecast} ${midX},${pt.yForecast} ${pt.x},${pt.yForecast}`;
  }, '');

  // Build confidence interval band path
  const bandTopPath = chartPoints.reduce((acc, pt, i, arr) => {
    if (i === 0) return `M ${pt.x},${pt.yMax}`;
    const prev = arr[i - 1];
    const midX = (prev.x + pt.x) / 2;
    return `${acc} C ${midX},${prev.yMax} ${midX},${pt.yMax} ${pt.x},${pt.yMax}`;
  }, '');

  const bandBottomPath = [...chartPoints].reverse().reduce((acc, pt, i, arr) => {
    if (i === 0) return `L ${pt.x},${pt.yMin}`;
    const prev = arr[i - 1];
    const midX = (prev.x + pt.x) / 2;
    return `${acc} C ${midX},${prev.yMin} ${midX},${pt.yMin} ${pt.x},${pt.yMin}`;
  }, '');

  const confidenceBandD = `${bandTopPath} ${bandBottomPath} Z`;

  // Build normal line path
  const normalPath = chartPoints.reduce((acc, pt, i, arr) => {
    if (i === 0) return `M ${pt.x},${pt.yNormal}`;
    const prev = arr[i - 1];
    const midX = (prev.x + pt.x) / 2;
    return `${acc} C ${midX},${prev.yNormal} ${midX},${pt.yNormal} ${pt.x},${pt.yNormal}`;
  }, '');

  const peakPoint = chartPoints.find((p) => p.isPeak);

  const getLevelChip = (lvl: RiskLevel) => {
    switch (lvl) {
      case 'High':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#D9772F]/20 text-[#B85718] border border-[#D9772F]/30">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D9772F]" />
            <span>High</span>
          </span>
        );
      case 'Critical':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#C93B3B]/15 text-[#C93B3B] border border-[#C93B3B]/30">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C93B3B]" />
            <span>Critical</span>
          </span>
        );
      case 'Watch':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#D9A032]/20 text-[#9E6905] border border-[#D9A032]/30">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D9A032]" />
            <span>Watch</span>
          </span>
        );
      case 'Low':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#3E8E55]/15 text-[#2E6B40] border border-[#3E8E55]/25">
            <span className="w-1.5 h-1.5 rounded-full bg-[#3E8E55]" />
            <span>Low</span>
          </span>
        );
    }
  };

  const getChipStyle = (level: RiskLevel) => {
    switch (level) {
      case 'High':
        return 'bg-[#D9772F]/15 text-[#D9772F]';
      case 'Watch':
        return 'bg-[#D9A032]/20 text-[#9E6905]';
      case 'Critical':
        return 'bg-[#C93B3B]/15 text-[#C93B3B]';
      case 'Low':
      default:
        return 'bg-[#3E8E55]/15 text-[#3E8E55]';
    }
  };

  const handleCellClick = (crop: string, hazard: CropHazard) => {
    setSelectedCell((prev) => (prev && prev.crop === crop && prev.hazard === hazard ? null : { crop, hazard }));
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Toast Notification */}
      <Toast toast={toast} onDismiss={() => setToast(null)} />

      {/* Hero: the answer first — which sectors cross the rain rule, and when */}
      <div className="relative w-full rounded-[16px] overflow-hidden shadow-[0_2px_12px_rgba(31,74,52,0.08)] bg-[#1F4A34]">
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
          <img src={forecastHeroImg} alt="Misty farm hills" className="w-full h-full object-cover object-center" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1F4A34]/95 via-[#1F4A34]/75 to-[#1F4A34]/10" />
          <div className="absolute inset-0 bg-[#1F4A34]/20 mix-blend-multiply" />
        </div>
        <div className="relative z-10 p-6 md:p-8 text-white">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[12px] font-medium mb-3">
            <CloudRain className="w-3.5 h-3.5 text-[#E4ECDB]" strokeWidth={2} />
            <span>Risk forecast · Musanze</span>
          </div>
          <h1 className="text-[26px] md:text-[28px] font-normal leading-tight tracking-tight max-w-3xl">
            {alertRows.length === 0
              ? `No sector reaches Watch in the next ${FORECAST_RISK_DAYS} days.`
              : `${alertRows.length} of ${grid.length} sectors reach Watch or above in the next ${FORECAST_RISK_DAYS} days.`}
            {alertRows[0]?.firstAlertDate && ` First: ${alertRows[0].sector}, ${formatDayShort(alertRows[0].firstAlertDate)}.`}
          </h1>
          <p className="mt-2 text-[15px] text-white/90 max-w-3xl">
            Where and when the rain crosses your warning rule ({rainRuleText}), then each sector in detail.
            {isOfficer && unwarnedRows.length > 0 && ` ${unwarnedRows.length} of them have no warning yet.`}
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            {isOfficer && unwarnedRows.length > 0 && (
              <button
                onClick={() => onOpenWarning?.()}
                className="px-4 py-2 rounded-full bg-white text-[#17271D] text-[13px] font-semibold hover:bg-[#F4F6EF] transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
              >
                <AlertTriangle className="w-4 h-4 text-[#1F4A34]" strokeWidth={1.5} />
                Issue a warning
              </button>
            )}
            <button
              onClick={handleExportCsv}
              className="px-4 py-2 rounded-full text-white border border-white/40 text-[13px] font-semibold hover:bg-white/10 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Download className="w-4 h-4 text-[#E4ECDB]" strokeWidth={1.5} />
              Export CSV
            </button>
          </div>
          {isOfficer && <PageHelp help={OFFICER_HELP.forecast} tone="dark" />}
        </div>
      </div>

      {/* Sector by day: one grid answers where and when; click a row for its detail below */}
      <section className="bg-[#FBFCF8] rounded-[16px] p-5 border border-[rgba(31,74,52,0.10)] shadow-[0_2px_12px_rgba(31,74,52,0.05)] space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-[18px] font-semibold text-[#17271D]">Next {FORECAST_RISK_DAYS} days, sector by sector</h2>
            <p className="text-[13px] text-[#5B665E]">Millimetres of rain each day. Coloured days cross your rain rule. Press a sector to see it in detail below.</p>
          </div>
          <div className="flex items-center gap-3 text-[12px] text-[#5B665E]">
            {(['Watch', 'High', 'Critical'] as RiskLevel[]).map((lvl) => (
              <span key={lvl} className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-[4px]" style={{ backgroundColor: `${RISK_LEVEL_COLORS[lvl]}55` }} />
                {lvl}
              </span>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-separate border-spacing-y-1 text-[12.5px]">
            <caption className="sr-only">
              Rain in millimetres per sector and day for the next {FORECAST_RISK_DAYS} days, with the level each day reaches under your rain rule.
            </caption>
            <thead>
              <tr className="text-[#5B665E]">
                <th className="text-left font-semibold pb-1 pl-2 w-32">Sector</th>
                {(grid[0]?.days ?? []).map((d, i) => (
                  <th key={d.date} className={`font-medium pb-1 text-center ${i === 0 ? 'text-[#1F4A34] font-semibold' : ''}`}>
                    <span className="block">{i === 0 ? 'Today' : formatDayShort(d.date).slice(0, 3)}</span>
                    <span className="block text-[11px] tabular-nums">{d.date.slice(0, 5)}</span>
                  </th>
                ))}
                <th className="text-right font-semibold pb-1 pr-2 w-36">{isOfficer ? 'Warning' : 'Peak'}</th>
              </tr>
            </thead>
            <tbody>
              {shownRows.map((row) => {
                const selected = row.sector === chartSector;
                return (
                  <tr
                    key={row.sector}
                    onClick={() => setChartSector(row.sector)}
                    className={`cursor-pointer group ${selected ? '[&>td]:bg-[#E4ECDB]/70' : '[&>td]:hover:bg-[#F4F6EF]'}`}
                  >
                    <th scope="row" className="pl-2 py-1 rounded-l-lg font-semibold text-[#17271D] text-left">
                      {/* The sector name is the real button, so the row works with the keyboard */}
                      <button
                        type="button"
                        aria-pressed={selected}
                        onClick={(e) => {
                          e.stopPropagation();
                          setChartSector(row.sector);
                        }}
                        className="inline-flex items-center gap-1 cursor-pointer rounded-full"
                      >
                        {row.sector}
                        <ChevronRight className={`w-3.5 h-3.5 ${selected ? 'text-[#1F4A34]' : 'text-[#5B665E]'}`} />
                      </button>
                    </th>
                    {row.days.map((d) => (
                      <td key={d.date} className="py-1 px-0.5">
                        <span
                          title={`${row.sector} · ${formatDayShort(d.date)}: ${d.mm} mm (${d.level})`}
                          className={`block mx-auto w-full min-w-[34px] h-7 rounded-md text-center leading-7 tabular-nums ${
                            d.level === 'Low' ? 'bg-[#F4F6EF] text-[#5B665E]' : 'text-[#17271D] font-semibold'
                          }`}
                          style={d.level === 'Low' ? undefined : { backgroundColor: `${RISK_LEVEL_COLORS[d.level]}55` }}
                        >
                          {d.mm}
                          {d.level !== 'Low' && <span className="sr-only"> mm, {d.level}</span>}
                        </span>
                      </td>
                    ))}
                    <td className="pr-2 py-1 rounded-r-lg text-right">
                      {row.peak === 'Low' ? (
                        <span className="text-[#5B665E]">—</span>
                      ) : !isOfficer ? (
                        getLevelChip(row.peak)
                      ) : row.warned ? (
                        <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#1F4A34]">
                          <Check className="w-3.5 h-3.5" strokeWidth={2} />
                          Warned
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenWarning?.();
                          }}
                          className="px-3 py-1 rounded-full bg-[#1F4A34] text-white text-[12px] font-semibold hover:bg-[#2C6343] cursor-pointer"
                        >
                          Issue warning
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {alertRows.length > 0 && grid.length > alertRows.length && (
          <button
            type="button"
            onClick={() => setShowLowRows((v) => !v)}
            className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#1F4A34] hover:underline cursor-pointer"
          >
            <ChevronDown className={`w-4 h-4 transition-transform ${showLowRows ? 'rotate-180' : ''}`} />
            {showLowRows ? 'Show only sectors at Watch or above' : `Show the ${grid.length - alertRows.length} sectors at Low`}
          </button>
        )}
      </section>

      {/* The selected sector in detail: horizon, dry spell, heat, season onset, then the rain chart */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div>
          <h2 className="text-[20px] font-semibold text-[#17271D]">{chartSector} in detail</h2>
          <p className="text-[13px] text-[#5B665E]">Dry days, heat and the start of the rains, then the rain chart with its likely range.</p>
        </div>
        <div className="inline-flex bg-[#F4F6EF] p-1 rounded-full border border-[rgba(31,74,52,0.08)]">
          {(
            [
              { id: '10d', label: 'Next 10 days' },
              { id: 'month', label: 'This month' },
              { id: 'season', label: 'Season' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setHorizon(tab.id)}
              className={`px-3.5 py-1.5 text-[12px] font-medium rounded-full transition-all cursor-pointer ${
                horizon === tab.id ? 'bg-[#3E8E55] text-white shadow-xs' : 'text-[#5B665E] hover:text-[#17271D]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-stretch">
        {hazardCards
          .filter((card) => card.id === 'dry' || card.id === 'temp')
          .map((card) => {
            const Icon = card.id === 'dry' ? Sun : Thermometer;
            return (
              <div
                key={card.id}
                className="bg-[#FBFCF8] rounded-[16px] p-4 border border-[rgba(31,74,52,0.10)] shadow-[0_2px_12px_rgba(31,74,52,0.05)]"
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-[#E4ECDB] flex items-center justify-center">
                      <Icon className="w-3.5 h-3.5 text-[#1F4A34]" strokeWidth={1.5} />
                    </div>
                    <span className="text-[13px] font-medium text-[#17271D]">{card.label}</span>
                  </div>
                  {card.level && getLevelChip(card.level)}
                </div>
                <div className="text-[22px] font-semibold text-[#17271D] leading-tight mt-1 whitespace-nowrap tabular-nums">{card.value}</div>
                <p className="text-[12px] text-[#5B665E] mt-1 leading-snug">{card.subtext}</p>
              </div>
            );
          })}
        {/* Growing season onset: computed from the 30-day forecast (no risk colour, it is a date) */}
        <div className="bg-[#FBFCF8] rounded-[16px] p-4 border border-[rgba(31,74,52,0.10)] shadow-[0_2px_12px_rgba(31,74,52,0.05)]">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-[#E4ECDB] flex items-center justify-center">
                <Sprout className="w-3.5 h-3.5 text-[#1F4A34]" strokeWidth={1.5} />
              </div>
              <span className="text-[13px] font-medium text-[#17271D]">Season onset</span>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#E4ECDB] text-[#1F4A34] border border-[rgba(31,74,52,0.10)]">
              {onset.date === null ? 'Not yet' : onset.inDays === 0 ? 'Started' : `In ${onset.inDays} days`}
            </span>
          </div>
          <div className="text-[22px] font-semibold text-[#17271D] leading-tight mt-1 whitespace-nowrap tabular-nums">
            {onset.date ? formatDayShort(onset.date) : 'No onset'}
          </div>
          <p className="text-[12px] text-[#5B665E] mt-1 leading-snug">
            {onset.date === null
              ? `No steady rain in the 30-day forecast · usual ${onset.usualDate.slice(0, 5)}`
              : onset.vsUsualDays === null
              ? `Steady rain from the first forecast day · usual ${onset.usualDate.slice(0, 5)}`
              : `${Math.abs(onset.vsUsualDays)} days ${onset.vsUsualDays >= 0 ? 'later' : 'earlier'} than usual (${onset.usualDate.slice(0, 5)})`}
            {onset.hadFalseStart ? ' · false start before' : ''}
          </p>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* BAND 2 — RAINFALL CHART (Full width card with 82% confidence tint chip) */}
      {/* ========================================================================= */}
      <div className="bg-[#FBFCF8] rounded-[16px] p-5 border border-[rgba(31,74,52,0.10)] shadow-[0_2px_12px_rgba(31,74,52,0.05)]">
        {/* Header & Legend */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
          <div className="flex items-center gap-2.5">
            <h3 className="text-[16px] font-semibold text-[#17271D]">
              Rainfall forecast
            </h3>
            <span className="text-[12px] text-[#5B665E]">{chartSector}</span>
          </div>

          {/* Legend */}
          <div className="flex items-center gap-4 text-[11px] text-[#5B665E]">
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-[2.5px] bg-[#3E8E55] rounded-full inline-block" />
              <span className="font-medium text-[#17271D]">Forecast</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-2.5 bg-[#E4ECDB] border border-[#3E8E55]/30 rounded-xs inline-block" />
              <span>Likely range</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-[2px] border-b border-dashed border-[#5B665E] inline-block" />
              <span>Normal</span>
            </span>
          </div>
        </div>

        {/* SVG Line & Area Chart */}
        <div className="relative w-full overflow-hidden select-none my-1">
          <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="w-full h-auto overflow-visible"
          >
            <defs>
              <linearGradient id="bandGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#E4ECDB" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#E4ECDB" stopOpacity="0.30" />
              </linearGradient>
            </defs>

            {/* Y-axis gridlines & labels (0, 10, 20, 30, 40, 50 mm for 10d/month, 0-250 for season) */}
            {yGridValues.map((val) => {
              const y = padTop + chartInnerH - (val / maxScaleMm) * chartInnerH;
              return (
                <g key={val}>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={svgWidth - padRight}
                    y2={y}
                    stroke="rgba(31,74,52,0.10)"
                    strokeDasharray={val === 0 ? undefined : '3 3'}
                  />
                  <text
                    x={padLeft - 8}
                    y={y + 4}
                    textAnchor="end"
                    className="text-[12px] fill-[#5B665E] font-medium"
                  >
                    {val}
                  </text>
                </g>
              );
            })}

            {/* Shaded tint band = likely range (confidence interval) */}
            <path d={confidenceBandD} fill="url(#bandGradient)" />

            {/* Dashed muted line = Normal */}
            <path
              d={normalPath}
              fill="none"
              stroke="#5B665E"
              strokeWidth="1.75"
              strokeDasharray="4 4"
              strokeLinecap="round"
            />

            {/* Solid mid-green line = Forecast */}
            <path
              d={forecastPath}
              fill="none"
              stroke="#3E8E55"
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            {/* Data points & hover triggers */}
            {chartPoints.map((pt) => {
              const isHovered = hoveredPointIndex === pt.index;
              const isPeak = pt.isPeak;

              // 30-day x-axis labels every 5 days as dates (28/09, 03/10, 08/10, 13/10, 18/10, 23/10)
              const dateLabels30D: Record<number, string> = {
                0: '28/09',
                5: '03/10',
                10: '08/10',
                15: '13/10',
                20: '18/10',
                25: '23/10',
              };

              const shouldShowLabel =
                horizon === 'month' ? pt.index in dateLabels30D : true;

              const labelText =
                horizon === 'month' ? dateLabels30D[pt.index] : pt.xLabel;

              return (
                <g
                  key={pt.index}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredPointIndex(pt.index)}
                  onMouseLeave={() => setHoveredPointIndex(null)}
                >
                  {/* Hover vertical guide */}
                  {isHovered && (
                    <line
                      x1={pt.x}
                      y1={padTop}
                      x2={pt.x}
                      y2={svgHeight - padBottom}
                      stroke="rgba(31,74,52,0.25)"
                      strokeDasharray="2 2"
                    />
                  )}

                  {/* Point circle */}
                  <circle
                    cx={pt.x}
                    cy={pt.yForecast}
                    r={isPeak ? 5.5 : isHovered ? 4.5 : 2.5}
                    fill={isPeak ? '#D9772F' : isHovered ? '#1F4A34' : '#3E8E55'}
                    stroke="#FBFCF8"
                    strokeWidth="2"
                  />

                  {/* X axis labels with dates */}
                  {shouldShowLabel && (
                    <text
                      x={pt.x}
                      y={svgHeight - 12}
                      textAnchor="middle"
                      className={`text-[12px] ${
                        isPeak
                          ? 'fill-[#D9772F] font-semibold'
                          : isHovered
                          ? 'fill-[#17271D] font-medium'
                          : 'fill-[#5B665E]'
                      }`}
                    >
                      {labelText}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Peak / Total Highlight Label */}
            {peakPoint && currentHorizonPkg.peakLabel && (
              <g transform={`translate(${peakPoint.x}, ${peakPoint.yForecast - 14})`}>
                <rect
                  x="-45"
                  y="-18"
                  width="90"
                  height="18"
                  rx="9"
                  fill="#1F4A34"
                  className="shadow-xs"
                />
                <text
                  x="0"
                  y="-5"
                  textAnchor="middle"
                  className="text-[10px] font-semibold fill-white"
                >
                  {currentHorizonPkg.peakLabel}
                </text>
              </g>
            )}
          </svg>

          {/* Hover Tooltip */}
          {hoveredPointIndex !== null && chartPoints[hoveredPointIndex] && (
            <div
              className="absolute z-20 pointer-events-none px-3 py-1.5 rounded-lg bg-[#1F4A34] text-white text-[12px] shadow-md -translate-x-1/2 -translate-y-full"
              style={{
                left: `${(chartPoints[hoveredPointIndex].x / svgWidth) * 100}%`,
                top: `${(chartPoints[hoveredPointIndex].yForecast / svgHeight) * 100 - 10}%`,
              }}
            >
              <div className="font-semibold">
                {chartPoints[hoveredPointIndex].xLabel}
              </div>
              <div className="text-[#E4ECDB] text-[11px]">
                Forecast: {chartPoints[hoveredPointIndex].forecast} mm (range {chartPoints[hoveredPointIndex].rangeMin}–{chartPoints[hoveredPointIndex].rangeMax} mm)
              </div>
              <div className="text-[#E4ECDB]/80 text-[10px]">
                Normal: {chartPoints[hoveredPointIndex].normal} mm
              </div>
            </div>
          )}
        </div>

        {/* Caption below chart */}
        <div className="pt-3 border-t border-[rgba(31,74,52,0.06)] mt-2">
          <p className="text-[12px] text-[#5B665E]">
            Over the last {skill.days} days, the forecast was close to the rain gauge on {skill.hits} of {skill.days} days (Kinigi gauge, simulated data).
          </p>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* BAND 4 — CROP RISK MATRIX (Directly below sector card) */}
      {/* ========================================================================= */}
      <div className="bg-[#FBFCF8] rounded-[16px] p-5 border border-[rgba(31,74,52,0.10)] shadow-[0_2px_12px_rgba(31,74,52,0.05)]">
        <div className="mb-4 pb-2 border-b border-[rgba(31,74,52,0.06)]">
          <h3 className="text-[16px] font-semibold text-[#17271D]">
            Crop risk matrix
          </h3>
          <p className="text-[12px] text-[#5B665E]">
            {userSector
              ? `Your crops in ${userSector} over the next 10 days.`
              : 'Musanze priority crops over the next 10 days (highest sector shown).'}
          </p>
        </div>

        {/* Matrix Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[rgba(31,74,52,0.08)] text-[12px] text-[#5B665E]">
                <th className="py-2.5 px-3 font-medium">Crop</th>
                <th className="py-2.5 px-3 font-medium">Excess rain</th>
                <th className="py-2.5 px-3 font-medium">Dry spell</th>
                <th className="py-2.5 px-3 font-medium">Temperature</th>
                <th className="py-2.5 px-3 font-medium">Disease / pest</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(31,74,52,0.06)] text-[13px]">
              {cropRisk.map((row) => (
                <tr key={row.crop} className="hover:bg-[rgba(31,74,52,0.02)] transition-colors">
                  <td className="py-3 px-3 font-semibold text-[#17271D]">{row.crop}</td>
                  {CROP_HAZARDS.map((h) => {
                    const cell = row.cells[h.id];
                    const isSelected = selectedCell?.crop === row.crop && selectedCell.hazard === h.id;
                    return (
                      <td key={h.id} className="py-3 px-3">
                        <button
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => handleCellClick(row.crop, h.id)}
                          title={cell.reasons.join(' ')}
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold cursor-pointer hover:opacity-80 transition-opacity ${getChipStyle(cell.level)} ${
                            isSelected ? 'ring-2 ring-[#1F4A34]/40' : ''
                          }`}
                        >
                          {cropRiskChipText(cell)}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Farmer: why the model gave this level, and the officer's advice if there is one */}
        {!isOfficer && selectedCell && selectedCellData && (
          <div className="mt-3 p-3.5 rounded-xl bg-[#F4F6EF]/70 border border-[rgba(31,74,52,0.08)] space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[13px] font-semibold text-[#17271D]">
                {selectedCell.crop} · {selectedHazardLabel}
              </span>
              {getLevelChip(selectedCellData.level)}
            </div>
            <ul className="space-y-1">
              {selectedCellData.reasons.map((r) => (
                <li key={r} className="text-[12px] text-[#5B665E] leading-relaxed">
                  {r}
                </li>
              ))}
            </ul>
            {selectedAdvice && onSelectAdvisory ? (
              <button
                type="button"
                onClick={() => onSelectAdvisory(selectedAdvice)}
                className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#1F4A34] hover:underline cursor-pointer"
              >
                <span>Advice: {selectedAdvice.title}</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>
            ) : (
              <p className="text-[12px] text-[#5B665E]">No advice from your officer for this crop right now.</p>
            )}
          </div>
        )}

        {/* Caption below matrix */}
        <div className="pt-3 border-t border-[rgba(31,74,52,0.06)] mt-3 flex flex-wrap items-center gap-2 text-[12px] text-[#5B665E]">
          <Info className="w-4 h-4 text-[#1F4A34] flex-shrink-0" strokeWidth={1.5} />
          <span className="font-medium text-[#17271D]">{CROP_RISK_MODEL_LABEL}.</span>
          <span>
            Uses the 10-day forecast, the warning rules and active warnings. Tap a cell to see{' '}
            {isOfficer ? 'crop risk details' : 'why'}.
          </span>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* OFFICER CROP RISK DRAWER (FIX 5: Drawer title "Crop risk") */}
      {/* ========================================================================= */}
      {isOfficer && selectedCell && selectedCellData && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs animate-in fade-in"
          onClick={() => setSelectedCell(null)}
        >
          <div
            ref={cropDialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={`Crop risk: ${selectedCell.crop}`}
            className="w-full max-w-md bg-[#FBFCF8] h-full shadow-2xl p-6 flex flex-col justify-between overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-[rgba(31,74,52,0.08)]">
                <div>
                  <h3 className="text-[20px] font-semibold text-[#17271D]">Crop risk</h3>
                  <p className="text-[12px] text-[#5B665E] mt-0.5">{selectedCell.crop} · Musanze District</p>
                </div>
                <button
                  onClick={() => setSelectedCell(null)}
                  aria-label="Close"
                  className="w-8 h-8 rounded-full bg-[#F4F6EF] flex items-center justify-center text-[#5B665E] hover:text-[#17271D] hover:bg-[#E4ECDB] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-[#F4F6EF]/70 border border-[rgba(31,74,52,0.08)] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] text-[#5B665E] font-medium">Risk level</span>
                    {getLevelChip(selectedCellData.level)}
                  </div>
                  <div className="text-[14px] font-semibold text-[#17271D]">{selectedHazardLabel}</div>
                </div>

                <div className="p-3.5 rounded-xl bg-white border border-[rgba(31,74,52,0.08)] space-y-1">
                  <span className="text-[11.5px] text-[#5B665E] block font-medium">Affected sectors</span>
                  <span className="text-[13.5px] font-semibold text-[#17271D] block">
                    {selectedCellData.sectors.length ? selectedCellData.sectors.join(', ') : 'None at Watch or above'}
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-white border border-[rgba(31,74,52,0.08)] space-y-1.5">
                  <span className="text-[11.5px] text-[#5B665E] block font-medium">Why · {CROP_RISK_MODEL_LABEL}</span>
                  <ul className="space-y-1">
                    {selectedCellData.reasons.map((r) => (
                      <li key={r} className="text-[12.5px] text-[#17271D] leading-relaxed">
                        {r}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-3.5 rounded-xl bg-[#E4ECDB]/60 border border-[rgba(31,74,52,0.12)] space-y-1.5">
                  <span className="text-[11.5px] text-[#1F4A34] block font-semibold">Linked active warning</span>
                  {selectedWarning ? (
                    <>
                      <div className="text-[13.5px] font-semibold text-[#17271D]">{selectedWarning.title}</div>
                      <div className="text-[12px] text-[#5B665E] tabular-nums">
                        {(selectedWarning.totalSent ?? 0).toLocaleString()} farmers sent ·{' '}
                        {selectedWarning.acknowledgedPct ?? 0}% acknowledged
                      </div>
                    </>
                  ) : (
                    <div className="text-[12px] text-[#5B665E]">No active warning for this hazard and crop.</div>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[rgba(31,74,52,0.08)] flex items-center justify-end gap-2.5">
              <button
                onClick={() => setSelectedCell(null)}
                className="px-4 py-2 rounded-full bg-[#F4F6EF] text-[#5B665E] text-[12.5px] font-medium hover:text-[#17271D]"
              >
                Close
              </button>
              {selectedWarning && (
                <button
                  onClick={() => {
                    const wid = selectedWarning.id;
                    setSelectedCell(null);
                    if (onOpenWarning) onOpenWarning(wid);
                  }}
                  className="px-5 py-2 rounded-full bg-[#1F4A34] text-white text-[12.5px] font-medium hover:bg-[#2C6343] transition-all shadow-xs cursor-pointer active:scale-98"
                >
                  Open warning
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
