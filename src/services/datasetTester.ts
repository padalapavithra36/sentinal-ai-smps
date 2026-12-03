/**
 * Sentinel: Dataset Evaluation Engine
 * Evaluates the trained model against external or uploaded datasets.
 * Computes Confusion Matrix, Precision, Recall, F1-Score, ROC-AUC, and error analysis.
 */

import { scoreEmail, ENSEMBLE_THRESHOLD } from './ensembleClassifier';
import { extractFeatures } from './featureExtractor';
import { DatasetEvaluationReport, DatasetEvaluationRow, UncertaintyLevel } from '../types';

export function evaluateDataset(
  datasetName: string,
  rawRows: {
    id: string;
    sender: string;
    subject: string;
    text: string;
    ground_truth_label: 0 | 1;
    category: string;
  }[],
  threshold: number = ENSEMBLE_THRESHOLD
): DatasetEvaluationReport {
  const evaluatedRows: DatasetEvaluationRow[] = [];

  let tp = 0;
  let tn = 0;
  let fp = 0;
  let fn = 0;

  const perCategoryMap: Record<string, { total: number; correct: number; recall: number }> = {};

  rawRows.forEach((row) => {
    const scored = scoreEmail(row.text, row.subject, row.sender);
    const predictedLabel: 0 | 1 = scored.score >= threshold ? 1 : 0;
    const isCorrect = predictedLabel === row.ground_truth_label;

    let errorType: 'TP' | 'TN' | 'FP' | 'FN';
    if (row.ground_truth_label === 1 && predictedLabel === 1) {
      errorType = 'TP';
      tp++;
    } else if (row.ground_truth_label === 0 && predictedLabel === 0) {
      errorType = 'TN';
      tn++;
    } else if (row.ground_truth_label === 0 && predictedLabel === 1) {
      errorType = 'FP';
      fp++;
    } else {
      errorType = 'FN';
      fn++;
    }

    // Per-category tracking
    const cat = row.category || 'General';
    if (!perCategoryMap[cat]) {
      perCategoryMap[cat] = { total: 0, correct: 0, recall: 0 };
    }
    perCategoryMap[cat].total++;
    if (isCorrect) {
      perCategoryMap[cat].correct++;
    }

    // Warning tags
    const warnings: string[] = [];
    if (scored.evidence.urgency.length > 0) warnings.push('Urgency');
    if (scored.evidence.payment.length > 0) warnings.push('Financial Request');
    if (scored.evidence.credentials.length > 0) warnings.push('Credential Lure');
    if (scored.features.reply_mismatch) warnings.push('Reply-To Mismatch');
    if (scored.features.free_sender) warnings.push('Free-mail Sender');
    if (scored.features.ip_urls > 0) warnings.push('Direct IP Link');

    const gap = Math.abs(scored.per_model.random_forest - scored.per_model.gradient_boosting);
    let unc: UncertaintyLevel = 'Lower uncertainty';
    if (gap > 0.3) unc = 'High uncertainty (models disagree)';
    else if (gap > 0.15) unc = 'Moderate';

    evaluatedRows.push({
      id: row.id,
      sender: row.sender,
      subject: row.subject,
      text: row.text,
      ground_truth_label: row.ground_truth_label,
      category: row.category,
      predicted_score: +(scored.score).toFixed(3),
      predicted_label: predictedLabel,
      is_correct: isCorrect,
      error_type: errorType,
      uncertainty: unc,
      warnings
    });
  });

  // Calculate final category recall percentages
  for (const cat in perCategoryMap) {
    const item = perCategoryMap[cat];
    item.recall = item.total > 0 ? +(item.correct / item.total).toFixed(3) : 0;
  }

  const total = rawRows.length;
  const accuracy = total > 0 ? +((tp + tn) / total).toFixed(4) : 0;
  const precision = (tp + fp) > 0 ? +(tp / (tp + fp)).toFixed(4) : 0;
  const recall = (tp + fn) > 0 ? +(tp / (tp + fn)).toFixed(4) : 0;
  const f1 = (precision + recall) > 0 ? +((2 * precision * recall) / (precision + recall)).toFixed(4) : 0;

  // Approximate ROC-AUC using simple rank-sum or balanced accuracy
  const tpr = recall;
  const fpr = (fp + tn) > 0 ? fp / (fp + tn) : 0;
  const rocAuc = +((1 + tpr - fpr) / 2).toFixed(4);

  return {
    dataset_name: datasetName,
    total_samples: total,
    phishing_samples: tp + fn,
    legitimate_samples: tn + fp,
    threshold_used: threshold,
    tp,
    tn,
    fp,
    fn,
    accuracy,
    precision,
    recall,
    f1,
    roc_auc: Math.min(1.0, Math.max(0.0, rocAuc)),
    per_category: perCategoryMap,
    rows: evaluatedRows
  };
}

/**
 * Re-scores previously evaluated rows with a new decision threshold instantly.
 */
export function rescoreReport(
  report: DatasetEvaluationReport,
  newThreshold: number
): DatasetEvaluationReport {
  let tp = 0;
  let tn = 0;
  let fp = 0;
  let fn = 0;

  const perCategoryMap: Record<string, { total: number; correct: number; recall: number }> = {};

  const updatedRows = report.rows.map((row) => {
    const score = row.predicted_score ?? 0;
    const predictedLabel: 0 | 1 = score >= newThreshold ? 1 : 0;
    const isCorrect = predictedLabel === row.ground_truth_label;

    let errorType: 'TP' | 'TN' | 'FP' | 'FN';
    if (row.ground_truth_label === 1 && predictedLabel === 1) {
      errorType = 'TP';
      tp++;
    } else if (row.ground_truth_label === 0 && predictedLabel === 0) {
      errorType = 'TN';
      tn++;
    } else if (row.ground_truth_label === 0 && predictedLabel === 1) {
      errorType = 'FP';
      fp++;
    } else {
      errorType = 'FN';
      fn++;
    }

    const cat = row.category || 'General';
    if (!perCategoryMap[cat]) {
      perCategoryMap[cat] = { total: 0, correct: 0, recall: 0 };
    }
    perCategoryMap[cat].total++;
    if (isCorrect) {
      perCategoryMap[cat].correct++;
    }

    return {
      ...row,
      predicted_label: predictedLabel,
      is_correct: isCorrect,
      error_type: errorType
    };
  });

  for (const cat in perCategoryMap) {
    const item = perCategoryMap[cat];
    item.recall = item.total > 0 ? +(item.correct / item.total).toFixed(3) : 0;
  }

  const total = report.total_samples;
  const accuracy = total > 0 ? +((tp + tn) / total).toFixed(4) : 0;
  const precision = (tp + fp) > 0 ? +(tp / (tp + fp)).toFixed(4) : 0;
  const recall = (tp + fn) > 0 ? +(tp / (tp + fn)).toFixed(4) : 0;
  const f1 = (precision + recall) > 0 ? +((2 * precision * recall) / (precision + recall)).toFixed(4) : 0;

  const tpr = recall;
  const fpr = (fp + tn) > 0 ? fp / (fp + tn) : 0;
  const rocAuc = +((1 + tpr - fpr) / 2).toFixed(4);

  return {
    ...report,
    threshold_used: newThreshold,
    tp,
    tn,
    fp,
    fn,
    accuracy,
    precision,
    recall,
    f1,
    roc_auc: Math.min(1.0, Math.max(0.0, rocAuc)),
    per_category: perCategoryMap,
    rows: updatedRows
  };
}
