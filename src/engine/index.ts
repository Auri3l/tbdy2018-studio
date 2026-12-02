import { computeClassification } from './classification';
import { computeDriftAndPDelta } from './driftAndPDelta';
import { computeFoundation } from './foundation';
import { computeHazardStep } from './hazard';
import { computeIrregularities } from './irregularities';
import { computeMassAndStiffness } from './mechanics';
import { LOCATION_PRESETS } from './presets';
import { computeRcDetailing } from './rcDetailing';
import { buildSeismicForceChecks, computeDirectionSeismic } from './seismicLoads';
import type { BuildingInput, CheckStatus, ComplianceCheck, TbdyCalculationResult } from './types';

function aggregateStatus(checks: ComplianceCheck[]): CheckStatus {
  if (checks.some((c) => c.status === 'fail')) return 'fail';
  if (checks.some((c) => c.status === 'warn')) return 'warn';
  return 'pass';
}

export function runTbdy2018(input: BuildingInput): TbdyCalculationResult {
  const location =
    LOCATION_PRESETS.find((l) => l.id === input.locationId) ?? LOCATION_PRESETS[0];

  const hazard = computeHazardStep(
    location,
    input.soilClass,
    input.customDD2,
    input.customDD3
  );

  const classification = computeClassification(input, hazard.dd2.sds);
  const massStiffness = computeMassAndStiffness(input);

  const seismicX = computeDirectionSeismic(
    input,
    hazard.dd2,
    classification,
    massStiffness,
    massStiffness.dirX,
    true
  );
  const seismicY = computeDirectionSeismic(
    input,
    hazard.dd2,
    classification,
    massStiffness,
    massStiffness.dirY,
    false
  );

  const irregularities = computeIrregularities(input, classification, seismicX, seismicY);
  const driftPDelta = computeDriftAndPDelta(
    input,
    hazard.dd2,
    hazard.dd3,
    classification,
    massStiffness,
    seismicX,
    seismicY,
    irregularities
  );

  const rcDetailing = computeRcDetailing(input, classification, massStiffness, seismicX);
  const foundation = computeFoundation(
    input,
    hazard.dd2,
    classification,
    massStiffness,
    seismicX,
    seismicY,
    rcDetailing
  );
  const forceChecks = buildSeismicForceChecks(classification, seismicX, seismicY);

  const allChecks: ComplianceCheck[] = [
    ...classification.checks,
    ...forceChecks,
    ...irregularities.checks,
    ...driftPDelta.checks,
    ...rcDetailing.column.checks,
    ...rcDetailing.beam.checks,
    ...rcDetailing.joint.checks,
    ...rcDetailing.wall.checks,
    ...foundation.checks,
  ];

  const stepStatuses: Record<number, CheckStatus> = {};
  for (let step = 1; step <= 16; step++) {
    const stepChecks = allChecks.filter((c) => c.step === step);
    stepStatuses[step] = stepChecks.length > 0 ? aggregateStatus(stepChecks) : 'pass';
  }

  return {
    input,
    location,
    hazard,
    classification,
    massStiffness,
    seismicX,
    seismicY,
    irregularities,
    driftPDelta,
    rcDetailing,
    foundation,
    allChecks,
    stepStatuses,
  };
}

export * from './types';
export * from './constants';
export * from './presets';
export * from './hazard';
export * from './siteLifecycle';
export * from './damageAssessment';
export * from './steelDesign';
export * from './timberDesign';
export * from './handCalc';
