'use client';

import type { DragEvent, ChangeEvent } from 'react';

import { useRef, useState } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';
import CircularProgress from '@mui/material/CircularProgress';

import { CONFIG } from 'src/global-config';
import { DashboardContent } from 'src/layouts/dashboard';
import axiosInstance, { endpoints } from 'src/lib/axios';

// ── Types (mirror backend GeminiPrediction) ───────────────────────────────

type GeminiPrediction = {
  prediction: string;
  thalassemia_score: number; // 0–10
  confidence: number;        // 0–1
  recommendation: string;
  explanation: string;
};

// ── Helpers ───────────────────────────────────────────────────────────────

type AlertColor = 'error' | 'warning' | 'info' | 'success';

function predictionSeverity(prediction: string): AlertColor {
  const p = prediction.toLowerCase();
  if (p.includes('inconclusive')) return 'info';
  if (p.includes('possible')) return 'warning';
  if (p.includes('thalassemia')) return 'error';
  return 'success';
}

/** Returns a color based on the 0–10 thalassemia score. */
function scoreColor(score: number): string {
  if (score <= 3) return '#4caf50'; // green  → Normal
  if (score <= 6) return '#ff9800'; // orange → Borderline / Possible
  return '#f44336';                 // red    → Likely / Strong trait
}

/** Generates a random prediction result for frontend testing without the backend. */
function generateRandomResult(): GeminiPrediction {
  const score = Math.floor(Math.random() * 11); // 0–10

  let prediction: string;
  let recommendation: string;
  if (score <= 2) {
    prediction = 'Normal';
    recommendation = 'No signs of thalassemia detected. Routine follow-up is sufficient.';
  } else if (score <= 4) {
    prediction = 'Borderline';
    recommendation = 'Mildly atypical indicators. Consider repeat testing in a few months.';
  } else if (score <= 6) {
    prediction = 'Possible Thalassemia Trait';
    recommendation = 'Follow up with a hematologist and request hemoglobin electrophoresis.';
  } else if (score <= 8) {
    prediction = 'Likely Thalassemia';
    recommendation = 'Consult a specialist promptly for confirmatory testing.';
  } else {
    prediction = 'Strong Thalassemia Indicators';
    recommendation = 'Urgent clinical evaluation and confirmatory genetic testing recommended.';
  }

  const confidence = Math.round((0.6 + Math.random() * 0.4) * 100) / 100; // 0.60–1.00

  return {
    prediction,
    thalassemia_score: score,
    confidence,
    recommendation,
    explanation:
      '[MOCK] This is a randomly generated result for frontend testing. ' +
      'No backend call was made. Disable CONFIG.enableRandomResult to use the real API.',
  };
}

/** Simulates a short delay so the loading UI is still exercised in mock mode. */
function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

// ── Main view ─────────────────────────────────────────────────────────────

export function PredictView() {
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GeminiPrediction | null>(null);
  const [error, setError] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);

  const resetResult = () => {
    setResult(null);
    setError(null);
  };

  const handleFileSelect = (selected: File | null) => {
    setFile(selected);
    resetResult();
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    handleFileSelect(e.target.files?.[0] ?? null);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileSelect(e.dataTransfer.files?.[0] ?? null);
  };

  const handleSubmit = async () => {
    if (!file) return;

    setLoading(true);
    resetResult();

    try {
      // Mock mode: skip backend call and return a random result.
      if (CONFIG.enableRandomResult) {
        await delay(800);
        setResult(generateRandomResult());
        return;
      }

      const formData = new FormData();
      formData.append('file', file);

      const res = await axiosInstance.post<GeminiPrediction>(endpoints.predict, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setResult(res.data);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Prediction failed. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setFile(null);
    resetResult();
    if (inputRef.current) inputRef.current.value = '';
  };

  // ----------------------------------------------------------------------

  return (
    <DashboardContent>
      <Typography variant="h4" sx={{ mb: 0.5 }}>
        Thalassemia Prediction
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
        Upload a blood-test file or lab report image and let Gemini AI screen for
        thalassemia indicators.
      </Typography>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '420px 1fr' },
          gap: 3,
          alignItems: 'start',
        }}
      >
        {/* ── Upload card ──────────────────────────────────────────────── */}
        <Card sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Upload File
          </Typography>

          {/* Drop zone */}
          <Box
            role="button"
            tabIndex={0}
            onClick={() => inputRef.current?.click()}
            onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            sx={{
              border: '2px dashed',
              borderColor: isDragging ? 'primary.main' : file ? 'success.main' : 'divider',
              borderRadius: 2,
              p: 4,
              textAlign: 'center',
              cursor: 'pointer',
              bgcolor: isDragging ? 'action.hover' : 'background.neutral',
              transition: 'all 0.2s ease',
              outline: 'none',
              '&:hover': { borderColor: 'primary.main', bgcolor: 'action.hover' },
            }}
          >
            <input
              ref={inputRef}
              type="file"
              hidden
              onChange={handleInputChange}
              accept=".csv,.xlsx,.xls,.json,.txt,.png,.jpg,.jpeg,.webp,.gif,.pdf"
            />

            {file ? (
              <Box>
                <Typography variant="body1" color="success.main" fontWeight={600}>
                  {file.name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {(file.size / 1024).toFixed(1)} KB &nbsp;·&nbsp; Click to change
                </Typography>
              </Box>
            ) : (
              <Box>
                <Typography variant="body1" sx={{ mb: 0.5 }}>
                  {isDragging ? 'Drop the file here…' : 'Click or drag & drop to upload'}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  CSV · XLSX · JSON · TXT · PNG · JPG · PDF
                </Typography>
              </Box>
            )}
          </Box>

          {/* Hint */}
          <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1.5 }}>
            Accepted: data files (CSV, XLSX, JSON, TXT) or lab report images/PDFs
          </Typography>

          {/* Buttons */}
          <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
            <Button
              variant="contained"
              fullWidth
              disabled={!file || loading}
              onClick={handleSubmit}
            >
              {loading ? <CircularProgress size={22} color="inherit" /> : 'Run Prediction'}
            </Button>

            {file && (
              <Button
                variant="outlined"
                color="inherit"
                disabled={loading}
                onClick={handleClear}
              >
                Clear
              </Button>
            )}
          </Box>
        </Card>

        {/* ── Result card ───────────────────────────────────────────────── */}
        <Card sx={{ p: 3, minHeight: 300 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Result
          </Typography>

          {/* Loading */}
          {loading && (
            <Box sx={{ py: 5 }}>
              <LinearProgress sx={{ mb: 2, borderRadius: 1 }} />
              <Typography variant="body2" color="text.secondary" textAlign="center">
                Analysing with Gemini AI, please wait…
              </Typography>
            </Box>
          )}

          {/* Error */}
          {!loading && error && <Alert severity="error">{error}</Alert>}

          {/* Empty state */}
          {!loading && !error && !result && (
            <Typography variant="body2" color="text.disabled" sx={{ pt: 1 }}>
              Upload a file and click <strong>Run Prediction</strong> to see results here.
            </Typography>
          )}

          {/* Results */}
          {!loading && result && (
            <Box>
              {/* ── Thalassemia score gauge ─────────────────────────── */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2.5 }}>
                {/* Score circle */}
                <Box
                  sx={{
                    width: 72,
                    height: 72,
                    borderRadius: '50%',
                    border: `4px solid ${scoreColor(result.thalassemia_score)}`,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Typography
                    variant="h5"
                    fontWeight={700}
                    lineHeight={1}
                    sx={{ color: scoreColor(result.thalassemia_score) }}
                  >
                    {result.thalassemia_score}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" lineHeight={1.2}>
                    /10
                  </Typography>
                </Box>

                <Box sx={{ flex: 1 }}>
                  <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 0.25 }}>
                    {result.prediction}
                  </Typography>
                  <LinearProgress
                    variant="determinate"
                    value={result.thalassemia_score * 10}
                    sx={{
                      height: 8,
                      borderRadius: 1,
                      bgcolor: 'grey.200',
                      '& .MuiLinearProgress-bar': {
                        bgcolor: scoreColor(result.thalassemia_score),
                      },
                    }}
                  />
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
                    Thalassemia score (0 = normal · 10 = strong trait)
                  </Typography>
                </Box>
              </Box>

              <Divider sx={{ mb: 2 }} />

              {/* ── Confidence ────────────────────────────────────────── */}
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography variant="caption" color="text.secondary">
                    AI Confidence
                  </Typography>
                  <Typography variant="caption" fontWeight={700}>
                    {Math.round(result.confidence * 100)}%
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={result.confidence * 100}
                  color={predictionSeverity(result.prediction)}
                  sx={{ height: 7, borderRadius: 1 }}
                />
              </Box>

              <Divider sx={{ mb: 2 }} />

              {/* ── Prediction alert ──────────────────────────────────── */}
              <Alert severity={predictionSeverity(result.prediction)} sx={{ mb: 2 }}>
                <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
                  Recommendation
                </Typography>
                <Typography variant="caption">{result.recommendation}</Typography>
              </Alert>

              {/* ── Explanation ───────────────────────────────────────── */}
              <Box
                sx={{
                  bgcolor: 'background.neutral',
                  borderRadius: 1.5,
                  p: 2,
                }}
              >
                <Typography
                  variant="caption"
                  color="text.secondary"
                  display="block"
                  sx={{ mb: 0.75, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}
                >
                  AI Explanation
                </Typography>
                <Typography variant="body2" sx={{ lineHeight: 1.7 }}>
                  {result.explanation}
                </Typography>
              </Box>

              {/* ── Score legend ──────────────────────────────────────── */}
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 2 }}>
                {[
                  { label: '0–2 Normal', color: '#4caf50' },
                  { label: '3–4 Borderline', color: '#8bc34a' },
                  { label: '5–6 Possible', color: '#ff9800' },
                  { label: '7–8 Likely', color: '#f44336' },
                  { label: '9–10 Strong', color: '#b71c1c' },
                ].map(({ label, color }) => (
                  <Chip
                    key={label}
                    label={label}
                    size="small"
                    sx={{ fontSize: 10, bgcolor: color, color: '#fff' }}
                  />
                ))}
              </Box>
            </Box>
          )}
        </Card>
      </Box>
    </DashboardContent>
  );
}
