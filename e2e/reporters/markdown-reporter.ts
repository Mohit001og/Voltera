/**
 * reporters/markdown-reporter.ts
 *
 * Custom Playwright reporter that generates a structured Markdown file
 * summarising: Critical / Major / Minor issues, performance metrics,
 * and a test pass/fail table.
 */

import * as fs from 'fs';
import * as path from 'path';
import type {
  FullConfig,
  FullResult,
  Reporter,
  Suite,
  TestCase,
  TestResult,
  TestStep,
} from '@playwright/test/reporter';

interface TestRecord {
  title:    string;
  file:     string;
  status:   string;
  duration: number;
  error?:   string;
  tags:     string[];
}

interface PerfRecord {
  page:     string;
  loadMs:   number;
  passed:   boolean;
}

class MarkdownReporter implements Reporter {
  private outputFile: string;
  private records: TestRecord[] = [];
  private perfRecords: PerfRecord[] = [];
  private startTime = 0;
  private endTime = 0;

  constructor(options: { outputFile?: string } = {}) {
    this.outputFile = options.outputFile ?? 'test-report.md';
  }

  onBegin(_config: FullConfig, _suite: Suite) {
    this.startTime = Date.now();
    fs.mkdirSync(path.dirname(this.outputFile), { recursive: true });
  }

  onTestEnd(test: TestCase, result: TestResult) {
    const record: TestRecord = {
      title:    test.title,
      file:     path.basename(test.location.file),
      status:   result.status,
      duration: result.duration,
      error:    result.error?.message?.slice(0, 300),
      tags:     test.tags ?? [],
    };
    this.records.push(record);

    // Extract performance annotations if test set them
    const perfAnnotation = result.attachments?.find(a => a.name === 'perf');
    if (perfAnnotation?.body) {
      try {
        const p = JSON.parse(perfAnnotation.body.toString());
        this.perfRecords.push(p);
      } catch { /* ignore */ }
    }
  }

  onEnd(result: FullResult) {
    this.endTime = Date.now();
    this.writeReport(result);
  }

  private writeReport(result: FullResult) {
    const totalDurationSec = ((this.endTime - this.startTime) / 1000).toFixed(1);
    const passed   = this.records.filter(r => r.status === 'passed').length;
    const failed   = this.records.filter(r => r.status === 'failed').length;
    const skipped  = this.records.filter(r => r.status === 'skipped').length;
    const total    = this.records.length;
    const passRate = total > 0 ? Math.round((passed / total) * 100) : 0;

    const now = new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';

    // Categorise failures by severity
    const critical = this.records.filter(r =>
      r.status === 'failed' &&
      (r.file.includes('smoke') || r.file.includes('auth') || r.file.includes('dashboard'))
    );
    const major = this.records.filter(r =>
      r.status === 'failed' && !critical.includes(r) &&
      (r.file.includes('nav') || r.file.includes('form') || r.file.includes('api'))
    );
    const minor = this.records.filter(r =>
      r.status === 'failed' && !critical.includes(r) && !major.includes(r)
    );

    // Slow tests (> 10s)
    const slow = this.records.filter(r => r.duration > 10_000 && r.status !== 'skipped');

    const lines: string[] = [];

    // Header
    lines.push(`# Voltera E2E Test Report`);
    lines.push(``);
    lines.push(`> Generated: **${now}**`);
    lines.push(`> Suite duration: **${totalDurationSec}s** · Status: ${result.status === 'passed' ? '✅ PASSED' : '❌ FAILED'}`);
    lines.push(``);

    // Summary badges
    lines.push(`## Summary`);
    lines.push(``);
    lines.push(`| Metric | Value |`);
    lines.push(`|--------|-------|`);
    lines.push(`| ✅ Passed | ${passed} |`);
    lines.push(`| ❌ Failed | ${failed} |`);
    lines.push(`| ⏭ Skipped | ${skipped} |`);
    lines.push(`| 📊 Total | ${total} |`);
    lines.push(`| 🎯 Pass Rate | ${passRate}% |`);
    lines.push(`| ⏱ Duration | ${totalDurationSec}s |`);
    lines.push(``);

    // Critical issues
    lines.push(`## 🔴 Critical Issues`);
    lines.push(``);
    if (critical.length === 0) {
      lines.push(`> No critical issues detected. Core auth and dashboard flows are working.`);
    } else {
      lines.push(`> These failures block core user flows (login, registration, dashboard load).`);
      lines.push(``);
      for (const r of critical) {
        lines.push(`### ❌ ${r.title}`);
        lines.push(`**File:** \`${r.file}\` · **Duration:** ${(r.duration / 1000).toFixed(2)}s`);
        if (r.error) {
          lines.push(``);
          lines.push(`\`\`\``);
          lines.push(r.error);
          lines.push(`\`\`\``);
        }
        lines.push(``);
      }
    }

    // Major issues
    lines.push(`## 🟠 Major Issues`);
    lines.push(``);
    if (major.length === 0) {
      lines.push(`> No major issues detected.`);
    } else {
      for (const r of major) {
        lines.push(`### ❌ ${r.title}`);
        lines.push(`**File:** \`${r.file}\` · **Duration:** ${(r.duration / 1000).toFixed(2)}s`);
        if (r.error) {
          lines.push(``);
          lines.push(`\`\`\``);
          lines.push(r.error);
          lines.push(`\`\`\``);
        }
        lines.push(``);
      }
    }

    // Minor issues
    lines.push(`## 🟡 Minor Issues`);
    lines.push(``);
    if (minor.length === 0) {
      lines.push(`> No minor issues detected.`);
    } else {
      for (const r of minor) {
        lines.push(`- ❌ **${r.title}** (\`${r.file}\`) — ${r.error?.split('\n')[0] ?? 'unknown error'}`);
      }
    }
    lines.push(``);

    // Performance issues
    lines.push(`## ⚡ Performance Issues`);
    lines.push(``);
    if (slow.length === 0) {
      lines.push(`> All tests completed within acceptable time thresholds (< 10s).`);
    } else {
      lines.push(`| Test | File | Duration |`);
      lines.push(`|------|------|----------|`);
      for (const r of slow) {
        lines.push(`| ${r.title} | \`${r.file}\` | ${(r.duration / 1000).toFixed(2)}s |`);
      }
    }
    lines.push(``);

    // Full test table
    lines.push(`## 📋 Full Test Results`);
    lines.push(``);
    lines.push(`| # | Test | File | Status | Duration |`);
    lines.push(`|---|------|------|--------|----------|`);
    this.records.forEach((r, i) => {
      const icon = r.status === 'passed' ? '✅' : r.status === 'failed' ? '❌' : '⏭';
      lines.push(`| ${i + 1} | ${r.title} | \`${r.file}\` | ${icon} ${r.status} | ${(r.duration / 1000).toFixed(2)}s |`);
    });
    lines.push(``);

    // Screenshots notice
    lines.push(`## 📸 Screenshots`);
    lines.push(``);
    lines.push(`Screenshots are saved in \`playwright-report/screenshots/\` and embedded in the HTML report.`);
    lines.push(`Open \`playwright-report/index.html\` in a browser for the interactive report.`);
    lines.push(``);

    // Footer
    lines.push(`---`);
    lines.push(`*Report generated by Voltera E2E Playwright Suite · ${now}*`);

    fs.writeFileSync(this.outputFile, lines.join('\n'), 'utf-8');
    console.log(`\n📄 Markdown report: ${path.resolve(this.outputFile)}`);
  }
}

export default MarkdownReporter;
