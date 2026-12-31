import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Sparkles,
  Clock,
  Layers,
  Check,
  ArrowRight,
  RotateCcw,
  Rocket,
} from 'lucide-react';
import { Container } from '../components/layout/Container';
import { Section } from '../components/layout/Section';
import { Heading } from '../components/ui/Heading';
import { Text } from '../components/ui/Text';
import { Button } from '../components/ui/Button';
import { cn } from '../utils/cn';
import {
  PROJECT_TYPES,
  FEATURE_OPTIONS,
  DELIVERY_SPEEDS,
  calculateScopeEstimate,
  type ProjectTypeOption,
  type FeatureOption,
  type DeliverySpeedOption,
} from '../data/scopeEstimator';
import { getAvailabilityStatus } from '../utils/availabilityPulse';

export const SCOPE_PREFILL_STORAGE_KEY = 'infinyttech_scope_prefill';
export const SCOPE_PREFILL_EVENT = 'infinyttech:prefill-scope';

export interface ScopePrefillPayload {
  service: string;
  message: string;
}

interface ScopeEstimatorSectionProps {
  theme?: 'dark' | 'light';
  id?: string;
}

export const ScopeEstimatorSection: React.FC<ScopeEstimatorSectionProps> = ({
  theme = 'dark',
  id = 'scope-estimator',
}) => {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const isDark = theme === 'dark';

  const [projectType, setProjectType] =
    useState<ProjectTypeOption['id']>('web-app');
  const [selectedFeatures, setSelectedFeatures] = useState<
    FeatureOption['id'][]
  >(['auth', 'admin-cms']);
  const [speed, setSpeed] = useState<DeliverySpeedOption['id']>('mvp');

  const estimate = useMemo(
    () => calculateScopeEstimate(projectType, selectedFeatures, speed),
    [projectType, selectedFeatures, speed]
  );
  const availability = useMemo(() => getAvailabilityStatus(), []);

  const toggleFeature = (featureId: FeatureOption['id']) => {
    setSelectedFeatures((prev) =>
      prev.includes(featureId)
        ? prev.filter((item) => item !== featureId)
        : [...prev, featureId]
    );
  };

  const handleReset = () => {
    setProjectType('web-app');
    setSelectedFeatures(['auth', 'admin-cms']);
    setSpeed('mvp');
  };

  const handleContinueWithScope = () => {
    const payload: ScopePrefillPayload = {
      service: estimate.contactService,
      message: `Hi InfinytTech team, I'd like to discuss a ${availability.quarterLabel} project with this estimated scope:\n\n${estimate.summaryText}\n\nAdditional notes:`,
    };

    try {
      sessionStorage.setItem(SCOPE_PREFILL_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage errors in restricted environments
    }

    window.dispatchEvent(
      new CustomEvent<ScopePrefillPayload>(SCOPE_PREFILL_EVENT, {
        detail: payload,
      })
    );

    const contactEl =
      document.getElementById('contact') ||
      document.getElementById('contact-form');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      navigate('/contact#contact-form');
    }
  };

  return (
    <Section
      id={id}
      background={isDark ? 'primary' : 'light'}
      className="py-20 border-t border-border-primary"
    >
      <Container size="lg">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 text-caption text-accent-primary uppercase font-bold tracking-widest mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              {availability.quarterLabel} Interactive Scope Estimator
            </span>
            <Heading
              variant="h2"
              className="text-3xl sm:text-4xl font-medium tracking-tight mb-3"
            >
              Plan your product roadmap in 30 seconds.
            </Heading>
            <Text variant="body" className="text-secondary-text">
              Select your product type, core capabilities, and launch speed to
              preview an estimated timeline, recommended stack, and delivery
              roadmap.
            </Text>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className={cn(
              'inline-flex items-center gap-2 text-xs font-medium px-3.5 py-2 rounded-lg border transition-colors self-start md:self-auto cursor-pointer',
              isDark
                ? 'border-[#23262D] text-slate-300 hover:bg-[#171A20]'
                : 'border-slate-200 text-slate-600 hover:bg-slate-100'
            )}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Scope
          </button>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Controls */}
          <div className="lg:col-span-7 space-y-8">
            {/* Step 1: Project Type */}
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-secondary-text mb-3">
                1. What are you building?
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PROJECT_TYPES.map((item) => {
                  const active = projectType === item.id;
                  return (
                    <motion.button
                      key={item.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setProjectType(item.id)}
                      whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                      transition={{ duration: 0.16 }}
                      className={cn(
                        'text-left p-4 rounded-xl border transition-colors duration-200 cursor-pointer',
                        active
                          ? 'border-accent-primary bg-accent-primary/10 shadow-sm'
                          : isDark
                          ? 'border-[#23262D] bg-[#121417] hover:border-[#343944]'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      )}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-semibold text-sm text-primary-text">
                          {item.label}
                        </span>
                        <span
                          className={cn(
                            'w-4 h-4 rounded-full flex items-center justify-center border text-[10px]',
                            active
                              ? 'bg-accent-primary border-accent-primary text-black'
                              : 'border-border-primary'
                          )}
                        >
                          {active && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                        </span>
                      </div>
                      <p className="text-xs text-secondary-text leading-relaxed">
                        {item.tagline}
                      </p>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Features */}
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-secondary-text mb-3">
                2. Select key capabilities
              </p>
              <div className="flex flex-wrap gap-2.5">
                {FEATURE_OPTIONS.map((feature) => {
                  const active = selectedFeatures.includes(feature.id);
                  return (
                    <motion.button
                      key={feature.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleFeature(feature.id)}
                      whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                      transition={{ duration: 0.14 }}
                      className={cn(
                        'inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer',
                        active
                          ? 'border-accent-primary bg-accent-primary text-black font-semibold'
                          : isDark
                          ? 'border-[#23262D] bg-[#121417] text-slate-300 hover:border-[#343944]'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      )}
                    >
                      {active && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                      {feature.label}
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Delivery Speed */}
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-secondary-text mb-3">
                3. Launch target
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {DELIVERY_SPEEDS.map((option) => {
                  const active = speed === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSpeed(option.id)}
                      className={cn(
                        'text-left p-4 rounded-xl border transition-all cursor-pointer',
                        active
                          ? 'border-accent-primary bg-accent-primary/10'
                          : isDark
                          ? 'border-[#23262D] bg-[#121417] hover:border-[#343944]'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      )}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <Rocket
                          className={cn(
                            'w-4 h-4',
                            active ? 'text-accent-primary' : 'text-secondary-text'
                          )}
                        />
                        <span className="font-semibold text-sm text-primary-text">
                          {option.label}
                        </span>
                      </div>
                      <p className="text-xs text-secondary-text">
                        {option.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Live Blueprint Card */}
          <div className="lg:col-span-5">
            <div
              className={cn(
                'rounded-2xl border p-6 sm:p-7 sticky top-24',
                isDark
                  ? 'bg-[#121417] border-[#23262D] shadow-2xl shadow-black/40'
                  : 'bg-white border-slate-200 shadow-xl shadow-slate-200/60'
              )}
            >
              <div className="flex items-center justify-between gap-3 pb-5 mb-5 border-b border-border-primary">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-accent-primary block">
                    Live Project Blueprint
                  </span>
                  <h3 className="text-lg font-semibold text-primary-text mt-0.5">
                    {estimate.projectType.label}
                  </h3>
                </div>
                <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-accent-primary/15 text-accent-primary">
                  {estimate.speed.label}
                </span>
              </div>

              {/* Metrics */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div
                  className={cn(
                    'p-3.5 rounded-xl border',
                    isDark
                      ? 'bg-[#0B0D0F] border-[#1E2128]'
                      : 'bg-slate-50 border-slate-200/80'
                  )}
                >
                  <div className="flex items-center gap-1.5 text-xs text-secondary-text mb-1">
                    <Clock className="w-3.5 h-3.5 text-accent-primary" />
                    Est. Timeline
                  </div>
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={estimate.timelineLabel}
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                      transition={{ duration: 0.16 }}
                      className="text-lg font-bold text-primary-text"
                    >
                      {estimate.timelineLabel}
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div
                  className={cn(
                    'p-3.5 rounded-xl border',
                    isDark
                      ? 'bg-[#0B0D0F] border-[#1E2128]'
                      : 'bg-slate-50 border-slate-200/80'
                  )}
                >
                  <div className="flex items-center gap-1.5 text-xs text-secondary-text mb-1">
                    <Layers className="w-3.5 h-3.5 text-accent-primary" />
                    Delivery Model
                  </div>
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={estimate.speed.id}
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                      transition={{ duration: 0.16 }}
                      className="text-lg font-bold text-primary-text"
                    >
                      {estimate.speed.id === 'full-scale'
                        ? 'Full-Cycle Pod'
                        : 'Focused Sprint'}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              {/* Stack */}
              <div className="mb-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-secondary-text mb-2.5">
                  Recommended Stack
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {estimate.recommendedStack.map((tech) => (
                    <span
                      key={tech}
                      className={cn(
                        'text-xs px-2.5 py-1 rounded-md border',
                        isDark
                          ? 'bg-[#171A20] border-[#262A33] text-slate-200'
                          : 'bg-slate-100 border-slate-200 text-slate-700'
                      )}
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Delivery Phases */}
              <div className="mb-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-secondary-text mb-2">
                  Delivery Roadmap
                </p>
                <ul className="space-y-1.5">
                  {estimate.phases.map((phase) => (
                    <li
                      key={phase}
                      className="text-xs text-secondary-text flex items-center gap-2"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-accent-primary shrink-0" />
                      {phase}
                    </li>
                  ))}
                </ul>
              </div>

              <Button
                variant="primary"
                className="w-full py-3"
                onClick={handleContinueWithScope}
              >
                <span className="inline-flex items-center justify-center gap-2 whitespace-nowrap">
                  Continue With This Scope
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </span>
              </Button>
              <p className="text-[11px] text-center text-secondary-text mt-3">
                Pre-fills your project details in our contact form — no commitment.
              </p>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
};

export default ScopeEstimatorSection;
