'use client'

import { useState } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Loader2, ChevronDown, ChevronUp, AlertCircle, Info, Search } from 'lucide-react'

// Agent Configuration
const AGENT_ID = '698c4647562394b14cabc409'

// Theme Variables - Monokai
const THEME_VARS = {
  '--background': '70 10% 12%',
  '--foreground': '60 30% 96%',
  '--card': '70 10% 16%',
  '--card-foreground': '60 30% 96%',
  '--popover': '70 10% 16%',
  '--popover-foreground': '60 30% 96%',
  '--primary': '52 100% 62%',
  '--primary-foreground': '70 10% 10%',
  '--secondary': '70 10% 22%',
  '--secondary-foreground': '60 30% 96%',
  '--muted': '70 10% 26%',
  '--muted-foreground': '50 6% 58%',
  '--accent': '80 80% 50%',
  '--accent-foreground': '70 10% 10%',
  '--destructive': '338 95% 55%',
  '--destructive-foreground': '60 30% 96%',
  '--border': '70 8% 22%',
  '--input': '70 8% 28%',
  '--ring': '80 76% 53%',
  '--radius': '0rem',
} as React.CSSProperties

// TypeScript Interfaces
interface Issue {
  severity: string
  file: string
  line?: number
  description: string
  recommendation: string
}

interface FileBreakdown {
  fileName: string
  issueCount: number
  details: string
}

interface AnalysisData {
  overallScore: number
  totalFiles: number
  issuesFound: number
  securityAlerts: number
  criticalIssues: Issue[]
  warnings: Issue[]
  suggestions: Issue[]
  fileBreakdown: FileBreakdown[]
  recommendations: string[]
}

interface AnalysisResult {
  summary: string
  data: AnalysisData
}

// Sample data for demonstration
const SAMPLE_RESULT: AnalysisResult = {
  summary: 'Code analysis complete. Found 12 issues across 8 files with an overall score of 67/100.',
  data: {
    overallScore: 67,
    totalFiles: 8,
    issuesFound: 12,
    securityAlerts: 2,
    criticalIssues: [
      {
        severity: 'critical',
        file: 'src/auth/login.ts',
        line: 42,
        description: 'SQL injection vulnerability detected in user authentication query',
        recommendation: 'Use parameterized queries or prepared statements instead of string concatenation'
      },
      {
        severity: 'critical',
        file: 'src/api/users.ts',
        line: 87,
        description: 'Sensitive data exposed in error messages',
        recommendation: 'Remove detailed error information from client-facing responses'
      }
    ],
    warnings: [
      {
        severity: 'warning',
        file: 'src/utils/validation.ts',
        line: 23,
        description: 'Weak password validation regex allows common patterns',
        recommendation: 'Implement stronger password requirements (min 12 chars, mixed case, numbers, symbols)'
      },
      {
        severity: 'warning',
        file: 'src/components/Dashboard.tsx',
        line: 156,
        description: 'Missing error boundary for async component',
        recommendation: 'Wrap component with error boundary to handle runtime errors gracefully'
      },
      {
        severity: 'warning',
        file: 'src/api/middleware.ts',
        line: 34,
        description: 'CORS configuration too permissive',
        recommendation: 'Restrict allowed origins to specific domains instead of wildcard'
      }
    ],
    suggestions: [
      {
        severity: 'info',
        file: 'src/hooks/useAuth.ts',
        description: 'Consider using React Query for better caching and state management',
        recommendation: 'Migrate to React Query to reduce boilerplate and improve performance'
      },
      {
        severity: 'info',
        file: 'src/components/Table.tsx',
        line: 78,
        description: 'Large list rendering without virtualization',
        recommendation: 'Implement virtual scrolling for lists with 100+ items'
      },
      {
        severity: 'info',
        file: 'src/utils/formatting.ts',
        description: 'Duplicated date formatting logic across multiple files',
        recommendation: 'Extract common formatting utilities into shared helper functions'
      }
    ],
    fileBreakdown: [
      { fileName: 'src/auth/login.ts', issueCount: 3, details: '1 critical, 2 warnings' },
      { fileName: 'src/api/users.ts', issueCount: 2, details: '1 critical, 1 warning' },
      { fileName: 'src/utils/validation.ts', issueCount: 2, details: '2 warnings' },
      { fileName: 'src/components/Dashboard.tsx', issueCount: 1, details: '1 warning' },
      { fileName: 'src/hooks/useAuth.ts', issueCount: 1, details: '1 suggestion' },
      { fileName: 'src/components/Table.tsx', issueCount: 1, details: '1 suggestion' },
      { fileName: 'src/utils/formatting.ts', issueCount: 1, details: '1 suggestion' },
      { fileName: 'src/api/middleware.ts', issueCount: 1, details: '1 warning' }
    ],
    recommendations: [
      'Immediately patch SQL injection vulnerability in authentication module',
      'Implement Content Security Policy headers',
      'Add rate limiting to public API endpoints',
      'Review and update all third-party dependencies',
      'Enable TypeScript strict mode for better type safety'
    ]
  }
}

// Helper Components
function ScoreGauge({ score }: { score: number }) {
  const getScoreColor = (s: number) => {
    if (s >= 80) return 'text-accent'
    if (s >= 50) return 'text-primary'
    return 'text-destructive'
  }

  const getScoreBg = (s: number) => {
    if (s >= 80) return 'bg-accent/20'
    if (s >= 50) return 'bg-primary/20'
    return 'bg-destructive/20'
  }

  const getScoreLabel = (s: number) => {
    if (s >= 80) return 'Excellent'
    if (s >= 50) return 'Needs Work'
    return 'Critical'
  }

  return (
    <div className="flex flex-col items-center justify-center">
      <div className={`relative w-32 h-32 rounded-none ${getScoreBg(score)} border-2 border-border flex items-center justify-center`}>
        <div className="text-center">
          <div className={`text-4xl font-bold font-mono ${getScoreColor(score)}`}>
            {score}
          </div>
          <div className="text-xs text-muted-foreground font-mono">/ 100</div>
        </div>
      </div>
      <div className={`mt-3 text-sm font-semibold font-mono ${getScoreColor(score)}`}>
        {getScoreLabel(score)}
      </div>
    </div>
  )
}

function IssueCard({ issue }: { issue: Issue }) {
  const getSeverityVariant = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'critical':
        return 'destructive'
      case 'warning':
        return 'default'
      default:
        return 'secondary'
    }
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant={getSeverityVariant(issue.severity)} className="font-mono text-xs">
                {issue.severity.toUpperCase()}
              </Badge>
              {issue.severity === 'critical' && <AlertCircle className="h-4 w-4 text-destructive" />}
            </div>
            <CardTitle className="text-sm font-semibold text-foreground">
              {issue.description}
            </CardTitle>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0 space-y-2">
        <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono">
          <span className="bg-muted px-2 py-1">{issue.file}</span>
          {issue.line && <span className="bg-muted px-2 py-1">Line {issue.line}</span>}
        </div>
        <div className="bg-secondary p-3 border-l-2 border-accent">
          <p className="text-xs text-foreground">{issue.recommendation}</p>
        </div>
      </CardContent>
    </Card>
  )
}

function FileCard({ file, isExpanded, onToggle }: { file: FileBreakdown; isExpanded: boolean; onToggle: () => void }) {
  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3 cursor-pointer" onClick={onToggle}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 flex-1">
            <div className="bg-muted p-2">
              {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </div>
            <div>
              <CardTitle className="text-sm font-mono text-foreground">{file.fileName}</CardTitle>
              <CardDescription className="text-xs mt-1 font-mono">{file.details}</CardDescription>
            </div>
          </div>
          <Badge variant="secondary" className="font-mono">
            {file.issueCount}
          </Badge>
        </div>
      </CardHeader>
    </Card>
  )
}

function SkeletonLoader() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 bg-muted w-3/4"></div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="h-32 bg-muted"></div>
        <div className="h-32 bg-muted"></div>
        <div className="h-32 bg-muted"></div>
      </div>
      <div className="h-64 bg-muted"></div>
    </div>
  )
}

export default function Home() {
  const [repoUrl, setRepoUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [expandedFiles, setExpandedFiles] = useState<Set<string>>(new Set())
  const [useSampleData, setUseSampleData] = useState(false)

  const isValidGitHubUrl = (url: string) => {
    const githubPattern = /^https?:\/\/(www\.)?github\.com\/[\w-]+\/[\w.-]+\/?$/
    return githubPattern.test(url.trim())
  }

  const handleAnalyze = async () => {
    if (useSampleData) {
      setLoading(true)
      setTimeout(() => {
        setResult(SAMPLE_RESULT)
        setError(null)
        setLoading(false)
      }, 1500)
      return
    }

    if (!repoUrl.trim()) {
      setError('Please enter a GitHub repository URL')
      return
    }

    if (!isValidGitHubUrl(repoUrl)) {
      setError('Please enter a valid GitHub repository URL (e.g., https://github.com/username/repo)')
      return
    }

    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const response = await callAIAgent(
        `Analyze this GitHub repository for code quality, security issues, and best practices: ${repoUrl}`,
        AGENT_ID
      )

      if (response.success && response.response?.result) {
        const analysisData = response.response.result as AnalysisResult
        setResult(analysisData)
      } else {
        setError(response.error || 'Failed to analyze repository')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  const toggleFileExpansion = (fileName: string) => {
    setExpandedFiles(prev => {
      const next = new Set(prev)
      if (next.has(fileName)) {
        next.delete(fileName)
      } else {
        next.add(fileName)
      }
      return next
    })
  }

  const criticalCount = result?.data?.criticalIssues?.length ?? 0
  const warningCount = result?.data?.warnings?.length ?? 0
  const suggestionCount = result?.data?.suggestions?.length ?? 0

  return (
    <div style={THEME_VARS} className="min-h-screen bg-background text-foreground">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold font-mono text-primary mb-2">CodeReview AI</h1>
              <p className="text-sm text-muted-foreground font-mono">Automated code analysis and security scanning</p>
            </div>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 text-sm font-mono text-muted-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={useSampleData}
                  onChange={(e) => setUseSampleData(e.target.checked)}
                  className="w-4 h-4"
                />
                Sample Data
              </label>
            </div>
          </div>
        </div>

        {/* Repository Input */}
        <Card className="mb-8 bg-card border-border">
          <CardHeader>
            <CardTitle className="font-mono text-foreground">Repository Analysis</CardTitle>
            <CardDescription className="font-mono">Enter a GitHub repository URL to analyze code quality and security</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-3">
              <div className="flex-1">
                <Input
                  type="text"
                  placeholder="https://github.com/username/repo"
                  value={repoUrl}
                  onChange={(e) => setRepoUrl(e.target.value)}
                  disabled={loading || useSampleData}
                  className="bg-input border-border text-foreground font-mono"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleAnalyze()
                    }
                  }}
                />
              </div>
              <Button
                onClick={handleAnalyze}
                disabled={loading}
                className="bg-primary text-primary-foreground hover:bg-primary/90 font-mono"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Search className="mr-2 h-4 w-4" />
                    Analyze Repository
                  </>
                )}
              </Button>
            </div>
            {error && (
              <div className="mt-3 p-3 bg-destructive/10 border border-destructive text-destructive text-sm font-mono flex items-start gap-2">
                <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Loading State */}
        {loading && <SkeletonLoader />}

        {/* Results */}
        {!loading && result && (
          <div className="space-y-6">
            {/* Summary */}
            {result.summary && (
              <Card className="bg-card border-border">
                <CardContent className="pt-6">
                  <p className="text-sm text-foreground font-mono">{result.summary}</p>
                </CardContent>
              </Card>
            )}

            {/* Overview Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card className="bg-card border-border">
                <CardContent className="pt-6 text-center">
                  <ScoreGauge score={result.data?.overallScore ?? 0} />
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardContent className="pt-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold font-mono text-foreground mb-2">
                      {result.data?.totalFiles ?? 0}
                    </div>
                    <div className="text-xs text-muted-foreground font-mono">Files Analyzed</div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardContent className="pt-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold font-mono text-primary mb-2">
                      {result.data?.issuesFound ?? 0}
                    </div>
                    <div className="text-xs text-muted-foreground font-mono">Issues Found</div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardContent className="pt-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold font-mono text-destructive mb-2">
                      {result.data?.securityAlerts ?? 0}
                    </div>
                    <div className="text-xs text-muted-foreground font-mono">Security Alerts</div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Issues Panel */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="font-mono text-foreground">Issues Detected</CardTitle>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="critical" className="w-full">
                  <TabsList className="grid w-full grid-cols-3 bg-secondary">
                    <TabsTrigger value="critical" className="font-mono data-[state=active]:bg-card">
                      Critical ({criticalCount})
                    </TabsTrigger>
                    <TabsTrigger value="warnings" className="font-mono data-[state=active]:bg-card">
                      Warnings ({warningCount})
                    </TabsTrigger>
                    <TabsTrigger value="suggestions" className="font-mono data-[state=active]:bg-card">
                      Suggestions ({suggestionCount})
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="critical" className="mt-4">
                    <ScrollArea className="h-[400px] pr-4">
                      {Array.isArray(result.data?.criticalIssues) && result.data.criticalIssues.length > 0 ? (
                        <div className="space-y-3">
                          {result.data.criticalIssues.map((issue, idx) => (
                            <IssueCard key={idx} issue={issue} />
                          ))}
                        </div>
                      ) : (
                        <div className="flex items-center justify-center h-32 text-muted-foreground font-mono text-sm">
                          <Info className="mr-2 h-4 w-4" />
                          No critical issues found
                        </div>
                      )}
                    </ScrollArea>
                  </TabsContent>

                  <TabsContent value="warnings" className="mt-4">
                    <ScrollArea className="h-[400px] pr-4">
                      {Array.isArray(result.data?.warnings) && result.data.warnings.length > 0 ? (
                        <div className="space-y-3">
                          {result.data.warnings.map((issue, idx) => (
                            <IssueCard key={idx} issue={issue} />
                          ))}
                        </div>
                      ) : (
                        <div className="flex items-center justify-center h-32 text-muted-foreground font-mono text-sm">
                          <Info className="mr-2 h-4 w-4" />
                          No warnings found
                        </div>
                      )}
                    </ScrollArea>
                  </TabsContent>

                  <TabsContent value="suggestions" className="mt-4">
                    <ScrollArea className="h-[400px] pr-4">
                      {Array.isArray(result.data?.suggestions) && result.data.suggestions.length > 0 ? (
                        <div className="space-y-3">
                          {result.data.suggestions.map((issue, idx) => (
                            <IssueCard key={idx} issue={issue} />
                          ))}
                        </div>
                      ) : (
                        <div className="flex items-center justify-center h-32 text-muted-foreground font-mono text-sm">
                          <Info className="mr-2 h-4 w-4" />
                          No suggestions available
                        </div>
                      )}
                    </ScrollArea>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            {/* File Breakdown */}
            {Array.isArray(result.data?.fileBreakdown) && result.data.fileBreakdown.length > 0 && (
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="font-mono text-foreground">File Breakdown</CardTitle>
                  <CardDescription className="font-mono">Issues organized by file</CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[300px] pr-4">
                    <div className="space-y-2">
                      {result.data.fileBreakdown.map((file, idx) => (
                        <FileCard
                          key={idx}
                          file={file}
                          isExpanded={expandedFiles.has(file.fileName)}
                          onToggle={() => toggleFileExpansion(file.fileName)}
                        />
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            )}

            {/* Recommendations */}
            {Array.isArray(result.data?.recommendations) && result.data.recommendations.length > 0 && (
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="font-mono text-foreground">Recommendations</CardTitle>
                  <CardDescription className="font-mono">Prioritized action items</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {result.data.recommendations.map((rec, idx) => (
                      <div key={idx} className="flex items-start gap-3 p-3 bg-secondary border-l-2 border-accent">
                        <Badge variant="secondary" className="font-mono text-xs mt-0.5">
                          {idx + 1}
                        </Badge>
                        <p className="text-sm text-foreground font-mono flex-1">{rec}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Agent Status */}
        {!loading && !result && !error && !useSampleData && (
          <Card className="bg-card border-border">
            <CardContent className="pt-6 text-center">
              <div className="text-muted-foreground font-mono text-sm">
                <Info className="h-5 w-5 mx-auto mb-2" />
                Enter a GitHub repository URL to start analyzing code quality, security vulnerabilities, and best practices.
              </div>
            </CardContent>
          </Card>
        )}

        {/* Footer - Agent Info */}
        <Card className="mt-8 bg-card border-border">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between text-xs font-mono text-muted-foreground">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-accent rounded-full"></div>
                <span>Agent: Code Review Agent</span>
              </div>
              <span className="text-muted-foreground">ID: {AGENT_ID}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
