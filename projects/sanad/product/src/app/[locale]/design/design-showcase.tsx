'use client';

import { useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronRight,
  FolderOpen,
  Play,
  Wrench,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  Accordion,
  Badge,
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  Checkbox,
  Confidence,
  ConfirmDialog,
  Dialog,
  EmptyState,
  Field,
  IconButton,
  Input,
  LinkButton,
  Notice,
  PageHeader,
  Progress,
  RadioCards,
  RichText,
  RiskBadge,
  Section,
  Select,
  Sheet,
  Skeleton,
  StageProgress,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  Tabs,
  Tech,
  Term,
  Textarea,
  Toast,
  TrustBadge,
  useToast,
} from '@/components/ui';
import { RISK_LEVELS, TRUST_LEVELS } from '@/lib/trust';

export function DesignShowcase() {
  const t = useTranslations('ui');
  const { toast } = useToast();

  const [modelValue, setModelValue] = useState('WAE24460GC/08');
  const [voltageValue, setVoltageValue] = useState('');
  const [notesValue, setNotesValue] = useState(t('design.forms.notesValue'));
  const [pipeSize, setPipeSize] = useState('40');
  const [valveClosed, setValveClosed] = useState(true);
  const [bucketReady, setBucketReady] = useState(false);
  const [manualChoice, setManualChoice] = useState('search');
  const [metricUnits, setMetricUnits] = useState(true);
  const [readAloud, setReadAloud] = useState(false);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogModel, setDialogModel] = useState(
    t('design.overlays.dialogInputValue'),
  );
  const [sheetOpen, setSheetOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <div className="flex flex-col gap-10">
      <PageHeader
        eyebrow={t('design.eyebrow')}
        title={t('design.title')}
        description={t('design.description')}
        backHref="/"
        backLabel={t('design.backLabel')}
        action={
          <Button variant="action" size="md">
            <span>{t('design.primaryAction')}</span>
            <ArrowRight
              aria-hidden="true"
              className="h-4 w-4 shrink-0 rtl:-scale-x-100"
            />
          </Button>
        }
      />

      <Section
        id="buttons"
        title={t('design.sections.buttons')}
        description={t('design.sections.buttonsDesc')}
      >
        <Card className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="action">{t('design.buttons.action')}</Button>
            <Button variant="primary">{t('design.buttons.primary')}</Button>
            <Button variant="secondary">{t('design.buttons.secondary')}</Button>
            <Button variant="quiet">{t('design.buttons.quiet')}</Button>
            <Button variant="danger">{t('design.buttons.danger')}</Button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button variant="action" size="lg">
              {t('design.buttons.largeAction')}
            </Button>
            <Button variant="secondary" size="lg">
              {t('design.buttons.largeSecondary')}
            </Button>
            <Button variant="primary" loading>
              {t('design.buttons.loading')}
            </Button>
            <Button variant="secondary" disabled>
              {t('design.buttons.disabled')}
            </Button>
            <LinkButton href="/" variant="secondary">
              <span>{t('design.buttons.linkInternal')}</span>
              <ChevronRight
                aria-hidden="true"
                className="h-4 w-4 shrink-0 rtl:-scale-x-100"
              />
            </LinkButton>
            <IconButton label={t('design.buttons.iconLabel')} variant="secondary">
              <Wrench className="h-5 w-5" />
            </IconButton>
          </div>

          <div className="border-t border-line pt-4">
            <h3 className="text-sm font-semibold text-ink">
              {t('design.buttons.directionsHeading')}
            </h3>
            <p className="mt-1 text-sm text-muted">
              {t('design.buttons.flipHint')}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <Button variant="primary">
                <span>{t('design.buttons.nextStep')}</span>
                <ArrowRight
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 rtl:-scale-x-100"
                />
              </Button>
              <Button variant="secondary">
                <Play aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>{t('design.buttons.playAudio')}</span>
              </Button>
              <Badge tone="success" icon={<Check className="h-3.5 w-3.5" />}>
                {t('design.buttons.verifiedMark')}
              </Badge>
            </div>
          </div>
        </Card>
      </Section>

      <Section
        id="forms"
        title={t('design.sections.forms')}
        description={t('design.sections.formsDesc')}
      >
        <Card className="flex flex-col gap-6">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Field
              label={t('design.forms.modelLabel')}
              hint={t('design.forms.modelHint')}
              required
            >
              <Input
                value={modelValue}
                onChange={(event) => setModelValue(event.target.value)}
                placeholder={t('design.forms.modelPlaceholder')}
              />
            </Field>

            <Field
              label={t('design.forms.serialLabel')}
              error={t('design.forms.serialError')}
              required
            >
              <Input
                value={voltageValue}
                onChange={(event) => setVoltageValue(event.target.value)}
                placeholder={t('design.forms.serialPlaceholder')}
              />
            </Field>

            <Field label={t('design.forms.disabledLabel')}>
              <Input value={t('design.forms.disabledValue')} disabled readOnly />
            </Field>

            <Field
              label={t('design.forms.selectLabel')}
              hint={t('design.forms.selectHint')}
            >
              <Select
                value={pipeSize}
                onChange={(event) => setPipeSize(event.target.value)}
                placeholder={t('design.forms.selectPlaceholder')}
                options={[
                  { value: '32', label: t('design.forms.selectOpt1') },
                  { value: '40', label: t('design.forms.selectOpt2') },
                  { value: '50', label: t('design.forms.selectOpt3') },
                ]}
              />
            </Field>
          </div>

          <Field
            label={t('design.forms.notesLabel')}
            hint={t('design.forms.notesHint')}
          >
            <Textarea
              value={notesValue}
              onChange={(event) => setNotesValue(event.target.value)}
            />
          </Field>

          <div className="grid grid-cols-1 gap-6 border-t border-line pt-5 md:grid-cols-2">
            <div className="flex flex-col gap-1">
              <Checkbox
                label={t('design.forms.checkboxChecked')}
                description={t('design.forms.checkboxCheckedDesc')}
                checked={valveClosed}
                onChange={(event) => setValveClosed(event.target.checked)}
              />
              <Checkbox
                label={t('design.forms.checkboxUnchecked')}
                checked={bucketReady}
                onChange={(event) => setBucketReady(event.target.checked)}
              />
              <Checkbox
                label={t('design.forms.checkboxDisabled')}
                disabled
              />
            </div>

            <div className="flex flex-col gap-2">
              <Switch
                label={t('design.forms.switchLabel')}
                description={t('design.forms.switchDesc')}
                checked={metricUnits}
                onCheckedChange={setMetricUnits}
              />
              <Switch
                label={t('design.forms.switchOnLabel')}
                description={t('design.forms.switchOnDesc')}
                checked={readAloud}
                onCheckedChange={setReadAloud}
              />
            </div>
          </div>

          <div className="border-t border-line pt-5">
            <RadioCards
              name="manual-source"
              legend={t('design.forms.radioLegend')}
              value={manualChoice}
              onValueChange={setManualChoice}
              columns={3}
              options={[
                {
                  value: 'search',
                  label: t('design.forms.radioOpt1Title'),
                  description: t('design.forms.radioOpt1Desc'),
                },
                {
                  value: 'upload',
                  label: t('design.forms.radioOpt2Title'),
                  description: t('design.forms.radioOpt2Desc'),
                },
                {
                  value: 'general',
                  label: t('design.forms.radioOpt3Title'),
                  description: t('design.forms.radioOpt3Desc'),
                },
              ]}
            />
          </div>
        </Card>
      </Section>

      <Section
        id="layout"
        title={t('design.sections.layout')}
        action={
          <Button variant="secondary" size="md">
            {t('design.layout.sectionAction')}
          </Button>
        }
      >
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <Card interactive>
            <CardHeader>
              <h3 className="text-lg font-semibold text-ink">
                {t('design.layout.cardTitle')}
              </h3>
              <p className="text-sm text-muted">
                {t('design.layout.cardSubtitle')}
              </p>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-ink">{t('design.layout.cardBody')}</p>
            </CardContent>
            <CardFooter>
              <Button variant="primary">{t('design.layout.cardAction')}</Button>
            </CardFooter>
          </Card>

          <EmptyState
            icon={<FolderOpen className="h-6 w-6" />}
            title={t('design.layout.emptyTitle')}
            text={t('design.layout.emptyText')}
            action={
              <Button variant="secondary">
                {t('design.layout.emptyAction')}
              </Button>
            }
          />
        </div>
      </Section>

      <Section id="disclosure" title={t('design.sections.disclosure')}>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <Card>
            <Tabs
              data-testid="design-tabs"
              label={t('design.tabs.label')}
              items={[
                {
                  id: 'overview',
                  label: t('design.tabs.overview'),
                  content: (
                    <p className="text-sm text-ink">
                      {t('design.tabs.overviewBody')}
                    </p>
                  ),
                },
                {
                  id: 'tools',
                  label: t('design.tabs.tools'),
                  content: (
                    <p className="text-sm text-ink">
                      {t('design.tabs.toolsBody')}
                    </p>
                  ),
                },
                {
                  id: 'safety',
                  label: t('design.tabs.safety'),
                  content: (
                    <p className="text-sm text-ink">
                      {t('design.tabs.safetyBody')}
                    </p>
                  ),
                },
              ]}
            />
          </Card>

          <Accordion
            items={[
              {
                id: 'q1',
                title: t('design.accordion.q1Title'),
                content: t('design.accordion.q1Body'),
                defaultOpen: true,
              },
              {
                id: 'q2',
                title: t('design.accordion.q2Title'),
                content: t('design.accordion.q2Body'),
              },
              {
                id: 'q3',
                title: t('design.accordion.q3Title'),
                content: t('design.accordion.q3Body'),
              },
            ]}
          />
        </div>
      </Section>

      <Section id="overlays" title={t('design.sections.overlays')}>
        <Card className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-3">
            <Button
              data-testid="design-open-dialog"
              variant="primary"
              onClick={() => setDialogOpen(true)}
            >
              {t('design.overlays.openDialog')}
            </Button>
            <Button
              data-testid="design-open-sheet"
              variant="secondary"
              onClick={() => setSheetOpen(true)}
            >
              {t('design.overlays.openSheet')}
            </Button>
            <Button
              data-testid="design-open-confirm"
              variant="danger"
              onClick={() => setConfirmOpen(true)}
            >
              {t('design.overlays.openConfirm')}
            </Button>
            <Button
              variant="quiet"
              onClick={() =>
                toast({
                  title: t('design.overlays.toastInfoTitle'),
                  description: t('design.overlays.toastInfoDesc'),
                  tone: 'info',
                })
              }
            >
              {t('design.overlays.triggerInfoToast')}
            </Button>
            <Button
              variant="quiet"
              onClick={() =>
                toast({
                  title: t('design.overlays.toastSuccessTitle'),
                  description: t('design.overlays.toastSuccessDesc'),
                  tone: 'success',
                })
              }
            >
              {t('design.overlays.triggerSuccessToast')}
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <Toast
              tone="info"
              title={t('design.overlays.toastInfoTitle')}
              description={t('design.overlays.toastInfoDesc')}
            />
            <Toast
              tone="success"
              title={t('design.overlays.toastSuccessTitle')}
              description={t('design.overlays.toastSuccessDesc')}
            />
            <Toast
              tone="warning"
              title={t('design.overlays.toastWarningTitle')}
              description={t('design.overlays.toastWarningDesc')}
            />
            <Toast
              tone="danger"
              title={t('design.overlays.toastDangerTitle')}
              description={t('design.overlays.toastDangerDesc')}
            />
          </div>
        </Card>

        <Dialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          title={t('design.overlays.dialogTitle')}
          description={t('design.overlays.dialogDescription')}
          footer={
            <>
              <Button variant="secondary" onClick={() => setDialogOpen(false)}>
                {t('actions.cancel')}
              </Button>
              <Button variant="action" onClick={() => setDialogOpen(false)}>
                {t('design.overlays.dialogSave')}
              </Button>
            </>
          }
        >
          <Field label={t('design.overlays.dialogInputLabel')}>
            <Input
              value={dialogModel}
              onChange={(event) => setDialogModel(event.target.value)}
            />
          </Field>
        </Dialog>

        <Sheet
          open={sheetOpen}
          onClose={() => setSheetOpen(false)}
          title={t('design.overlays.sheetTitle')}
          description={t('design.overlays.sheetDescription')}
          footer={
            <Button variant="primary" onClick={() => setSheetOpen(false)}>
              {t('design.overlays.sheetDone')}
            </Button>
          }
        >
          <p className="text-sm text-ink">{t('design.overlays.sheetBody')}</p>
        </Sheet>

        <ConfirmDialog
          open={confirmOpen}
          onClose={() => setConfirmOpen(false)}
          onConfirm={() => setConfirmOpen(false)}
          title={t('design.overlays.confirmTitle')}
          description={t('design.overlays.confirmDescription')}
          confirmLabel={t('design.overlays.confirmButton')}
          variant="danger"
        />
      </Section>

      <Section id="progress" title={t('design.sections.progress')}>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <Card className="flex flex-col gap-4">
            <Progress
              value={65}
              label={t('design.progress.barLabel')}
              showLabel
              showValue
              tone="primary"
            />
            <StageProgress
              stage={t('design.progress.stageText')}
              detail={t('design.progress.stageDetail')}
              value={42}
            />
          </Card>

          <Card className="flex flex-col gap-3">
            <p className="text-sm font-medium text-muted">
              {t('design.progress.skeletonCaption')}
            </p>
            <div className="flex items-center gap-3">
              <Skeleton variant="circle" />
              <div className="min-w-0 flex-1">
                <Skeleton variant="text" lines={2} />
              </div>
            </div>
            <Skeleton variant="block" className="h-16" />
          </Card>
        </div>
      </Section>

      <Section id="notices" title={t('design.sections.notices')}>
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Notice tone="info" title={t('design.notices.infoTitle')}>
              {t('design.notices.infoBody')}
            </Notice>
            <Notice tone="success" title={t('design.notices.successTitle')}>
              {t('design.notices.successBody')}
            </Notice>
            <Notice tone="warning" title={t('design.notices.warningTitle')}>
              {t('design.notices.warningBody')}
            </Notice>
            <Notice tone="danger" title={t('design.notices.dangerTitle')}>
              {t('design.notices.dangerBody')}
            </Notice>
          </div>

          <Card className="flex flex-wrap items-center gap-2.5">
            <Badge tone="neutral">{t('design.badges.neutral')}</Badge>
            <Badge tone="primary">{t('design.badges.primary')}</Badge>
            <Badge tone="action">{t('design.badges.action')}</Badge>
            <Badge tone="success">{t('design.badges.success')}</Badge>
            <Badge tone="warning">{t('design.badges.warning')}</Badge>
            <Badge tone="danger">{t('design.badges.danger')}</Badge>
            <Badge tone="info">{t('design.badges.info')}</Badge>
          </Card>
        </div>
      </Section>

      <Section
        id="trust"
        title={t('design.sections.trust')}
        description={t('design.sections.trustDesc')}
      >
        <Card className="flex flex-col gap-6">
          <div>
            <h3 className="text-sm font-semibold text-ink">
              {t('design.trust.trustHeading')}
            </h3>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {TRUST_LEVELS.map((level) => (
                <TrustBadge key={level} level={level} />
              ))}
            </div>
          </div>

          <div className="border-t border-line pt-5">
            <h3 className="text-sm font-semibold text-ink">
              {t('design.trust.riskHeading')}
            </h3>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {RISK_LEVELS.map((level) => (
                <RiskBadge key={level} level={level} />
              ))}
            </div>
          </div>

          <div className="border-t border-line pt-5">
            <h3 className="text-sm font-semibold text-ink">
              {t('design.trust.confidenceHeading')}
            </h3>
            <div className="mt-3 flex flex-col gap-3">
              <div className="flex flex-wrap gap-3">
                <Confidence value={35} />
                <Confidence value={68} />
                <Confidence value={88} />
                <Confidence value={98} />
              </div>
              <div>
                <Confidence value={88} confirmed />
              </div>
            </div>
          </div>
        </Card>
      </Section>

      <Section id="text" title={t('design.sections.text')}>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <Card className="flex flex-col gap-5">
            <div>
              <h3 className="text-sm font-semibold text-ink">
                {t('design.text.techHeading')}
              </h3>
              <p className="mt-2 max-w-[68ch] text-base text-ink">
                {t('design.text.techSentenceBefore')}
                <Tech mono>WAE24460GC/08</Tech>
                {t('design.text.techSentenceMiddle')}
                <Tech>2.5 Nm</Tech>
                {t('design.text.techSentenceAfter')}
                <Tech mono>service-manual-2026.pdf</Tech>.
              </p>
            </div>

            <div className="border-t border-line pt-4">
              <h3 className="text-sm font-semibold text-ink">
                {t('design.text.termHeading')}
              </h3>
              <ul className="mt-2 list-disc space-y-1.5 ps-5 text-base text-ink">
                <li>
                  <Term
                    label={t('design.text.termLabel')}
                    original={t('design.text.termOriginal')}
                  />
                </li>
                <li>
                  <Term
                    label={t('design.text.termLabel2')}
                    original={t('design.text.termOriginal2')}
                    mono
                  />
                </li>
              </ul>
            </div>
          </Card>

          <Card data-testid="design-richtext">
            <h3 className="text-sm font-semibold text-ink">
              {t('design.text.richTextHeading')}
            </h3>
            <RichText
              className="mt-3 max-w-[68ch]"
              text={t('design.text.richTextSample', {
                token: '{{fact:torque}}',
                scriptTag: '<script>alert(1)</script>',
              })}
              renderToken={(token) =>
                token === 'fact:torque' ? (
                  <Badge tone="success">
                    <Tech>{t('design.text.richTextTokenValue')}</Tech>
                  </Badge>
                ) : undefined
              }
            />
          </Card>
        </div>
      </Section>

      <Section id="table" title={t('design.sections.table')}>
        <Table
          label={t('design.table.label')}
          caption={t('design.table.label')}
          className="min-w-[620px]"
        >
          <TableHead>
            <TableRow>
              <TableHeaderCell>{t('design.table.colPart')}</TableHeaderCell>
              <TableHeaderCell>{t('design.table.colCode')}</TableHeaderCell>
              <TableHeaderCell>{t('design.table.colSpec')}</TableHeaderCell>
              <TableHeaderCell>{t('design.table.colQty')}</TableHeaderCell>
              <TableHeaderCell>{t('design.table.colSource')}</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow>
              <TableCell className="font-medium">
                {t('design.table.row1Part')}
              </TableCell>
              <TableCell>
                <Tech mono>{t('design.table.row1Code')}</Tech>
              </TableCell>
              <TableCell>
                <Tech>{t('design.table.row1Spec')}</Tech>
              </TableCell>
              <TableCell>
                <Tech>{t('design.table.row1Qty')}</Tech>
              </TableCell>
              <TableCell>
                <TrustBadge level="manufacturer" />
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="font-medium">
                {t('design.table.row2Part')}
              </TableCell>
              <TableCell>
                <Tech mono>{t('design.table.row2Code')}</Tech>
              </TableCell>
              <TableCell>{t('design.table.row2Spec')}</TableCell>
              <TableCell>
                <Tech>{t('design.table.row2Qty')}</Tech>
              </TableCell>
              <TableCell>
                <TrustBadge level="standard" />
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="font-medium">
                {t('design.table.row3Part')}
              </TableCell>
              <TableCell>
                <Tech mono>{t('design.table.row3Code')}</Tech>
              </TableCell>
              <TableCell>
                <Tech>{t('design.table.row3Spec')}</Tech>
              </TableCell>
              <TableCell>
                <Tech>{t('design.table.row3Qty')}</Tech>
              </TableCell>
              <TableCell>
                <TrustBadge level="calculated" />
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Section>
    </div>
  );
}
