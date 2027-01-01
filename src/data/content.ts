export type CategorySlug =
  | 'git'
  | 'terminal'
  | 'docker'
  | 'sql'
  | 'code'
  | 'prompts'
  | 'symbols'
  | 'weak-keys';

export type StandardCategorySlug = Exclude<CategorySlug, 'weak-keys'>;

export type DifficultyLevel = 'easy' | 'medium' | 'hard';
export type CodeLanguage = 'js' | 'python';
export type TestDuration = 30 | 60 | 120 | 300;

export interface LevelMeta {
  level: DifficultyLevel;
  label: string;
  shortLabel: string;
  badge: string;
  description: string;
}

export const LEVEL_META: Record<DifficultyLevel, LevelMeta> = {
  easy: {
    level: 'easy',
    label: 'Beginner',
    shortLabel: 'Beg',
    badge: '01',
    description: 'Core everyday commands, clean syntax, and foundational habits.',
  },
  medium: {
    level: 'medium',
    label: 'Intermediate',
    shortLabel: 'Int',
    badge: '02',
    description: 'Flags, composition, debugging flows, joins, and modern patterns.',
  },
  hard: {
    level: 'hard',
    label: 'Advanced',
    shortLabel: 'Adv',
    badge: '03',
    description: 'Production workflows, optimization, automation, and dense symbols.',
  },
};

export function getLevelLabel(level: DifficultyLevel): string {
  return LEVEL_META[level].label;
}

export interface CategoryMeta {
  slug: CategorySlug;
  name: string;
  shortName: string;
  promptPrefix: '$' | '>' | '';
  keycapLabel: string;
  description: string;
  sampleLine: string;
  beginnerFocus: string;
  advancedFocus: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    slug: 'git',
    name: 'Git',
    shortName: 'Git',
    promptPrefix: '$',
    keycapLabel: 'git',
    description: 'Commits, branching, recovery, rebases, worktrees, and history surgery.',
    sampleLine: 'git commit --amend --no-edit',
    beginnerFocus: 'status, staging, commits, push & pull',
    advancedFocus: 'rebase -i, bisect, reflog, worktrees & force-with-lease',
  },
  {
    slug: 'terminal',
    name: 'Terminal',
    shortName: 'Terminal',
    promptPrefix: '$',
    keycapLabel: 'sh',
    description: 'Files, pipes, grep, find, awk, sed, networking, SSH, and automation.',
    sampleLine: 'grep -rn "TODO" src/ | wc -l',
    beginnerFocus: 'navigation, listing, reading files, creating directories',
    advancedFocus: 'xargs, awk, sed, rsync, process & socket debugging',
  },
  {
    slug: 'docker',
    name: 'Docker',
    shortName: 'Docker',
    promptPrefix: '$',
    keycapLabel: 'dkr',
    description: 'Images, containers, ports, volumes, Compose, multi-arch builds, and hygiene.',
    sampleLine: 'docker compose up -d --build',
    beginnerFocus: 'ps, pull, run, logs, stop & build basics',
    advancedFocus: 'buildx, prod compose, health checks, inspect & pruning',
  },
  {
    slug: 'sql',
    name: 'SQL',
    shortName: 'SQL',
    promptPrefix: '',
    keycapLabel: 'SQL',
    description: 'PostgreSQL CRUD, joins, aggregates, CTEs, window functions, JSONB, and indexes.',
    sampleLine: 'SELECT u.name, COUNT(o.id) FROM users u;',
    beginnerFocus: 'SELECT, WHERE, INSERT, UPDATE, DELETE & sorting',
    advancedFocus: 'window functions, CTEs, partial indexes & transactions',
  },
  {
    slug: 'code',
    name: 'Code',
    shortName: 'Code',
    promptPrefix: '',
    keycapLabel: '{ }',
    description: 'Idiomatic TypeScript, JavaScript, and Python patterns you write every day.',
    sampleLine: 'const doubled = numbers.map((n) => n * 2);',
    beginnerFocus: 'variables, functions, loops, imports & data literals',
    advancedFocus: 'generics, async pipelines, decorators, caching & utilities',
  },
  {
    slug: 'prompts',
    name: 'AI Prompts',
    shortName: 'AI Prompts',
    promptPrefix: '>',
    keycapLabel: 'AI',
    description: 'Clear engineering prompts with roles, constraints, structured outputs, and reviews.',
    sampleLine: 'Review this pull request and list the top 3 risks.',
    beginnerFocus: 'clear asks, context framing, explaining & testing code',
    advancedFocus: 'strict JSON schemas, architecture tradeoffs & migration plans',
  },
  {
    slug: 'symbols',
    name: 'Symbols',
    shortName: 'Symbols',
    promptPrefix: '',
    keycapLabel: '!=',
    description: 'Brackets, arrow functions, operators, regex lookaheads, and shell expansions.',
    sampleLine: 'if (a !== b && (c || !d)) { g(); }',
    beginnerFocus: 'parens, brackets, arrows, quotes & boolean logic',
    advancedFocus: 'regex assertions, arithmetic expansions & chained operators',
  },
  {
    slug: 'weak-keys',
    name: 'My weak keys',
    shortName: 'My weak keys',
    promptPrefix: '',
    keycapLabel: 'Δms',
    description: 'Adaptive drill weighted toward your slowest and most error-prone characters.',
    sampleLine: 'Adaptive practice built from your keystroke latency.',
    beginnerFocus: 'targeted repetition on lagging keys',
    advancedFocus: 'eliminating hesitation on symbol chords',
  },
];

export interface ContentItem {
  id: string;
  text: string;
  title: string;
  explanation: string;
  tip: string;
  tags: string[];
  category: StandardCategorySlug;
  level: DifficultyLevel;
  language?: CodeLanguage;
  order: number;
}

interface RawEntry {
  text: string;
  title: string;
  explanation: string;
  tip: string;
  tags: string[];
}

function hydrate(
  category: StandardCategorySlug,
  level: DifficultyLevel,
  entries: RawEntry[],
  language?: CodeLanguage
): ContentItem[] {
  const prefix = language ? `${category}-${language}-${level}` : `${category}-${level}`;
  return entries.map((entry, idx) => ({
    ...entry,
    id: `${prefix}-${String(idx + 1).padStart(2, '0')}`,
    category,
    level,
    language,
    order: idx + 1,
  }));
}

const RAW_CONTENT: {
  git: Record<DifficultyLevel, RawEntry[]>;
  terminal: Record<DifficultyLevel, RawEntry[]>;
  docker: Record<DifficultyLevel, RawEntry[]>;
  sql: Record<DifficultyLevel, RawEntry[]>;
  code: Record<CodeLanguage, Record<DifficultyLevel, RawEntry[]>>;
  prompts: Record<DifficultyLevel, RawEntry[]>;
  symbols: Record<DifficultyLevel, RawEntry[]>;
} = {
  git: {
    easy: [
      {
        text: 'git status',
        title: 'Check working tree',
        explanation: 'Shows which files are staged, modified, or untracked on your current branch.',
        tip: 'Run git status -sb for a compact one-line-per-file summary with branch tracking.',
        tags: ['basics', 'inspect'],
      },
      {
        text: 'git init',
        title: 'Initialize repository',
        explanation: 'Creates a new .git directory to start tracking the current project with version control.',
        tip: 'Use git init -b main if your global config still defaults to master.',
        tags: ['basics', 'setup'],
      },
      {
        text: 'git add .',
        title: 'Stage all changes',
        explanation: 'Adds all new, modified, and deleted files in the current folder to the staging area.',
        tip: 'Use git add -p instead to review and stage changes chunk by chunk.',
        tags: ['staging', 'basics'],
      },
      {
        text: 'git commit -m "fix: correct typo"',
        title: 'Record a commit',
        explanation: 'Saves staged changes to history with a short, descriptive Conventional Commit message.',
        tip: 'Prefixes like feat:, fix:, refactor:, and docs: keep git log easy to scan.',
        tags: ['commit', 'conventions'],
      },
      {
        text: 'git log --oneline -n 10',
        title: 'Compact commit history',
        explanation: 'Lists the 10 most recent commits, showing each short hash and subject on one line.',
        tip: 'Add --stat to see which files changed in each commit.',
        tags: ['history', 'inspect'],
      },
      {
        text: 'git branch -a',
        title: 'List all branches',
        explanation: 'Displays both your local branches and remote-tracking branches with * on the active one.',
        tip: 'Add -v to also view the last commit hash and message for each branch.',
        tags: ['branching', 'inspect'],
      },
      {
        text: 'git diff',
        title: 'Inspect unstaged edits',
        explanation: 'Shows line-by-line changes in your working tree that have not been staged yet.',
        tip: 'Use git diff --word-diff when reviewing small edits inside long lines.',
        tags: ['diff', 'inspect'],
      },
      {
        text: 'git pull origin main',
        title: 'Fetch and integrate',
        explanation: 'Downloads new commits from the origin remote main branch and merges them into your branch.',
        tip: 'Configure git config pull.rebase true to keep a cleaner linear history.',
        tags: ['remote', 'sync'],
      },
      {
        text: 'git push origin main',
        title: 'Publish commits',
        explanation: 'Uploads your local commits on main to the remote repository named origin.',
        tip: 'On a brand-new branch, use git push -u origin HEAD to set upstream tracking.',
        tags: ['remote', 'sync'],
      },
      {
        text: 'git switch main',
        title: 'Switch branches cleanly',
        explanation: 'Modern command dedicated to switching to an existing branch without overloading checkout.',
        tip: 'Use git switch - to toggle back to the previous branch you were on.',
        tags: ['branching', 'navigation'],
      },
      {
        text: 'git fetch --all --prune',
        title: 'Sync remote refs safely',
        explanation: 'Downloads updates from all remotes and removes stale refs for branches deleted on the server.',
        tip: 'Unlike git pull, fetch never modifies your working tree or active branch.',
        tags: ['remote', 'cleanup'],
      },
      {
        text: 'git restore README.md',
        title: 'Discard file edits',
        explanation: 'Reverts unstaged changes in README.md back to the version in the staging area or HEAD.',
        tip: 'This overwrites local edits permanently—check git diff before restoring.',
        tags: ['undo', 'safety'],
      },
    ],
    medium: [
      {
        text: 'git switch -c feature/login-form',
        title: 'Create & switch branch',
        explanation: 'Creates a new branch named feature/login-form from HEAD and switches to it immediately.',
        tip: 'Slashes like feature/, fix/, or chore/ group related branches visually in Git GUIs.',
        tags: ['branching', 'workflow'],
      },
      {
        text: 'git diff --staged',
        title: 'Review staged snapshot',
        explanation: 'Displays exact changes queued for your next commit before you write the message.',
        tip: 'Checking --staged prevents accidental debug logs or secrets from entering history.',
        tags: ['diff', 'review'],
      },
      {
        text: 'git commit --amend --no-edit',
        title: 'Add to previous commit',
        explanation: 'Folds newly staged edits into the latest commit without changing its commit message.',
        tip: 'Only amend commits that have not been pushed to a shared branch yet.',
        tags: ['commit', 'history'],
      },
      {
        text: 'git stash push -m "wip: nav bar"',
        title: 'Shelve work in progress',
        explanation: 'Temporarily saves tracked modifications under a named stash entry so you can switch context.',
        tip: 'Add -u to include untracked files in your stash.',
        tags: ['stash', 'workflow'],
      },
      {
        text: 'git stash pop',
        title: 'Restore latest stash',
        explanation: 'Re-applies the most recent stashed changes and removes that entry from the stash list.',
        tip: 'Use git stash apply instead if you want to keep the stash backup around.',
        tags: ['stash', 'workflow'],
      },
      {
        text: 'git reset --soft HEAD~1',
        title: 'Undo commit, keep staged',
        explanation: 'Moves the branch pointer back one commit while preserving all edits in the staging area.',
        tip: 'Ideal when you committed on the wrong branch or want to re-split a commit.',
        tags: ['undo', 'reset'],
      },
      {
        text: 'git merge --no-ff feature/auth',
        title: 'Merge with explicit node',
        explanation: 'Merges feature/auth and always creates a merge commit, preserving the branch topology.',
        tip: 'Makes reverting an entire feature later as simple as reverting one merge commit.',
        tags: ['merge', 'history'],
      },
      {
        text: 'git cherry-pick a1b2c3d',
        title: 'Copy a single commit',
        explanation: 'Applies the diff introduced by commit a1b2c3d onto your currently checked-out branch.',
        tip: 'Common for backporting a hotfix from main onto a release branch.',
        tags: ['history', 'hotfix'],
      },
      {
        text: 'git tag -a v1.2.0 -m "release 1.2.0"',
        title: 'Create annotated tag',
        explanation: 'Adds a permanent release marker with author, date, and message metadata attached to HEAD.',
        tip: 'Tags are not pushed automatically—run git push origin v1.2.0 or --tags.',
        tags: ['release', 'tags'],
      },
      {
        text: 'git blame -L 10,30 src/app.ts',
        title: 'Trace line authorship',
        explanation: 'Shows which commit and author last modified lines 10 through 30 of src/app.ts.',
        tip: 'Add -w to ignore whitespace-only commits when searching for the real logic change.',
        tags: ['inspect', 'debugging'],
      },
      {
        text: 'git branch -d feature/login-form',
        title: 'Delete merged branch',
        explanation: 'Safely removes a local branch only if its commits have already been merged upstream.',
        tip: 'Git blocks deletion if unmerged work exists; -D forces it when you are certain.',
        tags: ['branching', 'cleanup'],
      },
      {
        text: 'git remote -v',
        title: 'Verify remote URLs',
        explanation: 'Lists configured remote names along with their fetch and push URLs.',
        tip: 'Useful for confirming whether a repo uses HTTPS or SSH authentication.',
        tags: ['remote', 'inspect'],
      },
    ],
    hard: [
      {
        text: 'git rebase -i HEAD~4',
        title: 'Interactive rebase',
        explanation: 'Opens an editor to reorder, squash, fixup, reword, or drop the last four commits.',
        tip: 'Use fixup to merge small correction commits silently without cluttering history.',
        tags: ['rebase', 'history'],
      },
      {
        text: 'git push --force-with-lease origin feat',
        title: 'Safe force push',
        explanation: 'Updates a rebased remote branch only if nobody else pushed new commits since your last fetch.',
        tip: 'Always prefer --force-with-lease over raw --force to avoid overwriting teammates.',
        tags: ['remote', 'safety'],
      },
      {
        text: 'git log --graph --oneline --decorate --all',
        title: 'Visualize commit graph',
        explanation: 'Draws an ASCII DAG showing every branch, tag, merge, and divergence in the repository.',
        tip: 'Alias this as git graph in your ~/.gitconfig for instant topology checks.',
        tags: ['history', 'visualization'],
      },
      {
        text: 'git reflog -n 15',
        title: 'Recover lost commits',
        explanation: 'Displays the local log of where HEAD and branches pointed, even after resets or rebases.',
        tip: 'Reflog entries survive for 30–90 days, letting you rescue almost any mistaken reset.',
        tags: ['recovery', 'safety'],
      },
      {
        text: 'git bisect start HEAD v1.0.0',
        title: 'Binary search a bug',
        explanation: 'Marks HEAD as bad and v1.0.0 as good to locate the exact regression commit in O(log n) steps.',
        tip: 'Pair with git bisect run npm test to find the bad commit completely automatically.',
        tags: ['debugging', 'bisect'],
      },
      {
        text: 'git worktree add -b hotfix ../hotfix main',
        title: 'Parallel checkout folder',
        explanation: 'Checks out a second branch into a sibling directory sharing the same .git object store.',
        tip: 'Lets you fix a production bug without stashing or switching your main workspace.',
        tags: ['worktree', 'workflow'],
      },
      {
        text: 'git revert --no-commit HEAD~2..HEAD',
        title: 'Undo range cleanly',
        explanation: 'Stages inverse changes for the last two commits so you can record them as one rollback commit.',
        tip: 'Unlike reset, revert is safe on shared branches because it adds forward history.',
        tags: ['undo', 'production'],
      },
      {
        text: 'git submodule update --init --recursive',
        title: 'Sync nested repos',
        explanation: 'Initializes, clones, and checks out all Git submodules including deeply nested ones.',
        tip: 'Run this after pulling changes whenever a dependency repo pin is updated.',
        tags: ['submodules', 'sync'],
      },
      {
        text: 'git log -S "fetchToken" --patch',
        title: 'Pickaxe code search',
        explanation: 'Finds commits that added or removed the exact string "fetchToken" and shows their diffs.',
        tip: 'Use -G instead of -S when you want to search with a regular expression.',
        tags: ['history', 'search'],
      },
      {
        text: 'git clean -fd --dry-run',
        title: 'Preview untracked cleanup',
        explanation: 'Lists untracked files (-f) and directories (-d) that would be removed without deleting them.',
        tip: 'Always pass -n or --dry-run first before running a destructive git clean -fd.',
        tags: ['cleanup', 'safety'],
      },
      {
        text: 'git stash push -u -m "wip: refactor auth"',
        title: 'Stash with untracked files',
        explanation: 'Saves both tracked modifications and brand-new untracked files under a clear label.',
        tip: 'Use git stash list to browse multiple named stashes later.',
        tags: ['stash', 'workflow'],
      },
      {
        text: 'git rebase --onto main old-base feature',
        title: 'Transplant a branch',
        explanation: 'Moves only the commits after old-base on feature and replays them cleanly onto main.',
        tip: 'Essential when a stacked PR branch loses or changes its parent base.',
        tags: ['rebase', 'advanced'],
      },
    ],
  },
  terminal: {
    easy: [
      {
        text: 'ls -lah',
        title: 'List detailed directory',
        explanation: 'Lists all files including hidden dotfiles (-a) in long format (-l) with human-readable sizes (-h).',
        tip: 'Add -t to sort newest files first or -S to sort largest files first.',
        tags: ['files', 'basics'],
      },
      {
        text: 'mkdir -p src/components/ui',
        title: 'Create nested folders',
        explanation: 'Creates the full directory path and succeeds quietly if parent folders already exist.',
        tip: 'Without -p, mkdir fails whenever an intermediate parent directory is missing.',
        tags: ['files', 'basics'],
      },
      {
        text: 'cp -r assets/ backup/',
        title: 'Copy directory recursively',
        explanation: 'Copies the assets directory and all files and subdirectories inside it to backup/.',
        tip: 'Add -v (verbose) to watch each file copied in real time.',
        tags: ['files', 'basics'],
      },
      {
        text: 'mv old-name.ts new-name.ts',
        title: 'Move or rename file',
        explanation: 'Renames old-name.ts to new-name.ts or relocates it if the destination is a directory.',
        tip: 'Use mv -i to prompt before accidentally overwriting an existing file.',
        tags: ['files', 'basics'],
      },
      {
        text: 'cat package.json',
        title: 'Print file contents',
        explanation: 'Writes the full contents of package.json to standard output in the terminal.',
        tip: 'For large files, prefer less file.log so you can scroll and search without flooding the terminal.',
        tags: ['reading', 'basics'],
      },
      {
        text: 'head -n 20 server.log',
        title: 'Read top lines',
        explanation: 'Displays the first 20 lines of server.log to inspect headers or startup output.',
        tip: 'Great for peeking at huge CSV files before opening them in code.',
        tags: ['reading', 'logs'],
      },
      {
        text: 'tail -n 30 app.log',
        title: 'Read bottom lines',
        explanation: 'Displays the last 30 lines of app.log where the newest errors usually appear.',
        tip: 'Swap -n 30 for -f to stream live appended log lines continuously.',
        tags: ['reading', 'logs'],
      },
      {
        text: 'wc -l src/**/*.ts',
        title: 'Count lines of code',
        explanation: 'Counts the newline characters across matching TypeScript files and prints a total.',
        tip: 'Pipe any command into wc -l to quickly count results (e.g., ls | wc -l).',
        tags: ['pipes', 'stats'],
      },
      {
        text: 'which node',
        title: 'Locate executable path',
        explanation: 'Prints the exact binary path on your PATH that runs when you type node.',
        tip: 'Helps debug version mismatches across nvm, volta, brew, or system installs.',
        tags: ['env', 'debugging'],
      },
      {
        text: 'touch .env.local',
        title: 'Create empty file',
        explanation: 'Creates .env.local if missing, or updates its modification timestamp if it already exists.',
        tip: 'Useful for quickly scaffolding placeholder configs or triggering file watchers.',
        tags: ['files', 'basics'],
      },
      {
        text: 'echo "$PATH" | tr ":" "\\n"',
        title: 'Inspect PATH entries',
        explanation: 'Replaces colons with newlines so every directory in PATH prints on its own readable line.',
        tip: 'Earlier directories take priority when two folders contain the same binary name.',
        tags: ['env', 'pipes'],
      },
      {
        text: 'cp .env.example .env',
        title: 'Bootstrap environment file',
        explanation: 'Copies a committed template file into your local .env so you can fill in private keys.',
        tip: 'Verify .env is listed in .gitignore before adding any real credentials.',
        tags: ['setup', 'security'],
      },
    ],
    medium: [
      {
        text: 'grep -rn "TODO" src/',
        title: 'Recursive text search',
        explanation: 'Searches recursively (-r) through src/ and prints matching lines with line numbers (-n).',
        tip: 'Add -i for case-insensitive matching or --exclude-dir=node_modules to stay fast.',
        tags: ['search', 'grep'],
      },
      {
        text: 'find . -name "*.log" -type f -mtime +7',
        title: 'Find old log files',
        explanation: 'Locates regular files (-type f) ending in .log that were modified more than 7 days ago.',
        tip: 'Add -size +100M to hunt down oversized files eating disk space.',
        tags: ['search', 'find'],
      },
      {
        text: 'chmod +x scripts/deploy.sh',
        title: 'Mark script executable',
        explanation: 'Adds execute permission so the shell script can be run directly with ./scripts/deploy.sh.',
        tip: 'Pair with #!/usr/bin/env bash as line 1 for portable execution across systems.',
        tags: ['permissions', 'scripts'],
      },
      {
        text: 'tail -f logs/app.log | grep -i "error"',
        title: 'Stream filtered errors',
        explanation: 'Continuously tails a live log file and prints only lines matching "error" (case-insensitive).',
        tip: 'Pass --line-buffered to grep when chaining multiple pipes on live streams.',
        tags: ['logs', 'pipes'],
      },
      {
        text: 'ps aux | grep -i "[n]ode"',
        title: 'Find running processes',
        explanation: 'Lists matching Node processes while using [n] to prevent grep from matching its own command.',
        tip: 'Check column 2 for the PID when you need to inspect or terminate a stuck server.',
        tags: ['process', 'debugging'],
      },
      {
        text: 'curl -s https://api.example.com/health | jq .',
        title: 'Fetch and format JSON',
        explanation: 'Silently fetches an API endpoint (-s) and pretty-prints the JSON response with jq.',
        tip: 'Add -w "\\n%{http_code}\\n" to print the HTTP status code right below the body.',
        tags: ['http', 'json'],
      },
      {
        text: 'ssh -i ~/.ssh/id_ed25519 deploy@10.0.0.12',
        title: 'SSH with explicit key',
        explanation: 'Connects to a remote host authenticating with a specific modern Ed25519 private key.',
        tip: 'Private keys must have 600 permissions (chmod 600 ~/.ssh/id_ed25519) or SSH rejects them.',
        tags: ['ssh', 'networking'],
      },
      {
        text: 'du -sh ./node_modules ./dist',
        title: 'Measure folder sizes',
        explanation: 'Summarizes total disk usage (-s) for each listed folder in human-readable units (-h).',
        tip: 'Run du -sh * | sort -h to instantly find the biggest folder inside any directory.',
        tags: ['disk', 'inspect'],
      },
      {
        text: 'ln -s /opt/app/current /var/www/app',
        title: 'Create symbolic link',
        explanation: 'Links /var/www/app to /opt/app/current so deployments can switch atomically by repointing.',
        tip: 'Always pass absolute paths when creating symlinks that live outside the current folder.',
        tags: ['files', 'deploy'],
      },
      {
        text: 'history | grep "docker" | tail -n 10',
        title: 'Search past commands',
        explanation: 'Filters your shell command history to show the 10 most recent docker invocations.',
        tip: 'Press Ctrl+R interactively to fuzzy-search your command history in place.',
        tags: ['productivity', 'shell'],
      },
      {
        text: 'export API_URL="https://staging.example.com"',
        title: 'Export environment variable',
        explanation: 'Sets API_URL in your current shell and exposes it to all child processes you launch next.',
        tip: 'Prefix a single command (NODE_ENV=test npm test) to scope a variable temporarily.',
        tags: ['env', 'shell'],
      },
      {
        text: 'sort access.log | uniq -c | sort -nr | head',
        title: 'Top repeated log entries',
        explanation: 'Sorts lines, counts consecutive duplicates (-c), and sorts numerically descending (-nr).',
        tip: 'uniq only merges adjacent duplicates—always sort first before piping into uniq.',
        tags: ['pipes', 'analytics'],
      },
    ],
    hard: [
      {
        text: 'find . -name "*.tmp" -print0 | xargs -0 rm -f',
        title: 'Delete safely with null bytes',
        explanation: 'Separates file paths using NUL bytes so filenames with spaces or quotes never break xargs.',
        tip: 'Test with echo rm -f before running destructive commands via xargs.',
        tags: ['find', 'safety'],
      },
      {
        text: "awk -F',' '{ sum += $3 } END { print sum }' sales.csv",
        title: 'Sum a CSV column',
        explanation: 'Splits rows on commas (-F), accumulates column 3, and outputs the total after EOF.',
        tip: 'Use NR>1 before { sum += $3 } to skip a header row cleanly.',
        tags: ['awk', 'data'],
      },
      {
        text: "sed -i 's/localhost:3000/api.example.com/g' .env",
        title: 'In-place string replace',
        explanation: 'Replaces every occurrence (/g) of localhost:3000 with api.example.com directly in .env.',
        tip: 'On macOS BSD sed requires an empty backup suffix: sed -i \'\' ...',
        tags: ['sed', 'automation'],
      },
      {
        text: 'tar -czvf backup-$(date +%F).tar.gz ./data',
        title: 'Create dated archive',
        explanation: 'Compresses ./data into a gzip tarball stamped with today’s ISO date (YYYY-MM-DD).',
        tip: 'Extract later with tar -xzvf backup-file.tar.gz.',
        tags: ['archive', 'backup'],
      },
      {
        text: "lsof -i :3000 | awk 'NR>1 {print $2}' | xargs kill -9",
        title: 'Free a busy port',
        explanation: 'Finds PIDs listening on TCP port 3000, skips the header row, and forcefully stops them.',
        tip: 'Try plain kill (SIGTERM) before kill -9 (SIGKILL) so servers clean up gracefully.',
        tags: ['networking', 'process'],
      },
      {
        text: 'rsync -avz --delete ./dist/ deploy@srv:/var/www/',
        title: 'Mirror build over SSH',
        explanation: 'Incrementally syncs compressed archive files and deletes remote orphans no longer in ./dist/.',
        tip: 'The trailing slash on ./dist/ copies contents; omitting it copies the folder itself.',
        tags: ['deploy', 'sync'],
      },
      {
        text: 'for f in *.png; do mv "$f" "img_$f"; done',
        title: 'Batch rename in loop',
        explanation: 'Loops over every PNG file in the folder and safely prefixes each filename with img_.',
        tip: 'Always quote "$f" so spaces in filenames do not split into separate arguments.',
        tags: ['scripting', 'files'],
      },
      {
        text: 'ssh -L 5432:localhost:5432 user@bastion -N',
        title: 'Forward remote DB port',
        explanation: 'Creates an encrypted SSH tunnel mapping local port 5432 to the remote database port.',
        tip: '-N tells SSH not to open a remote shell—perfect for keeping a tunnel running cleanly.',
        tags: ['ssh', 'networking'],
      },
      {
        text: 'curl -sSfL https://example.com/install.sh | sh',
        title: 'Safe remote script fetch',
        explanation: 'Fails on HTTP errors (-f), stays silent except errors (-sS), and follows redirects (-L).',
        tip: 'Prefer downloading and inspecting untrusted scripts before piping directly to sh.',
        tags: ['http', 'security'],
      },
      {
        text: 'jq -r ".dependencies | keys[]" package.json',
        title: 'Query JSON keys raw',
        explanation: 'Extracts every dependency name from package.json without surrounding quotes (-r).',
        tip: 'jq filters compose cleanly—pipe into sort or wc -l to analyze manifests.',
        tags: ['json', 'jq'],
      },
      {
        text: 'watch -n 2 "df -h / && free -h"',
        title: 'Monitor disk & memory',
        explanation: 'Re-runs disk and RAM usage checks every 2 seconds and highlights changing values live.',
        tip: 'Pass -d to watch to visually highlight exact numbers that changed between ticks.',
        tags: ['monitoring', 'ops'],
      },
      {
        text: 'cut -d"," -f1,3 users.csv | grep -v "^#" | sort -u',
        title: 'Deduplicate CSV fields',
        explanation: 'Selects columns 1 and 3, removes comment lines (-v), and outputs unique sorted rows (-u).',
        tip: 'Great lightweight pipeline when you do not need Python or pandas.',
        tags: ['pipes', 'data'],
      },
    ],
  },
  docker: {
    easy: [
      {
        text: 'docker ps',
        title: 'List running containers',
        explanation: 'Shows active containers with ID, image, status, port bindings, and assigned names.',
        tip: 'Use docker ps -a to include stopped and crashed containers.',
        tags: ['containers', 'inspect'],
      },
      {
        text: 'docker ps -a --format "table {{.Names}}\\t{{.Status}}"',
        title: 'Custom container table',
        explanation: 'Prints a clean two-column list of every container name and its current status.',
        tip: 'Custom Go template formatting keeps wide docker tables readable on small screens.',
        tags: ['containers', 'formatting'],
      },
      {
        text: 'docker images',
        title: 'List local images',
        explanation: 'Displays all downloaded and locally built container images along with tags and sizes.',
        tip: 'Prefer alpine or slim base images to cut image size and pull time dramatically.',
        tags: ['images', 'inspect'],
      },
      {
        text: 'docker pull node:22-alpine',
        title: 'Download base image',
        explanation: 'Fetches the lightweight Alpine Linux Node.js 22 image from Docker Hub before running.',
        tip: 'Pin major or minor versions in production rather than relying on :latest.',
        tags: ['images', 'setup'],
      },
      {
        text: 'docker build -t my-app:dev .',
        title: 'Build image from Dockerfile',
        explanation: 'Builds an image using the Dockerfile in the current directory and tags it my-app:dev.',
        tip: 'Keep a .dockerignore file excluding node_modules and .git for fast cached builds.',
        tags: ['build', 'images'],
      },
      {
        text: 'docker logs my-app',
        title: 'View container output',
        explanation: 'Fetches stdout and stderr logs emitted by the my-app container.',
        tip: 'Add -f to follow live logs and --tail 100 to skip older scrollback.',
        tags: ['debugging', 'logs'],
      },
      {
        text: 'docker stop my-app',
        title: 'Stop container gracefully',
        explanation: 'Sends SIGTERM so the process can finish requests, then SIGKILL after the timeout.',
        tip: 'Prefer docker stop over docker kill for databases and stateful services.',
        tags: ['lifecycle', 'basics'],
      },
      {
        text: 'docker start my-app',
        title: 'Restart stopped container',
        explanation: 'Starts an existing stopped container keeping its filesystem and configuration intact.',
        tip: 'Use docker restart my-app for a quick stop-and-start cycle.',
        tags: ['lifecycle', 'basics'],
      },
      {
        text: 'docker rm my-app',
        title: 'Remove container',
        explanation: 'Deletes the stopped container instance my-app without removing its underlying image.',
        tip: 'Run with --rm on temporary containers so Docker cleans them up automatically on exit.',
        tags: ['cleanup', 'basics'],
      },
      {
        text: 'docker rmi my-app:old',
        title: 'Delete local image',
        explanation: 'Removes an unused image tag to free local disk space.',
        tip: 'Docker prevents removing an image if a stopped container still references it.',
        tags: ['cleanup', 'images'],
      },
      {
        text: 'docker stats --no-stream',
        title: 'Snapshot resource usage',
        explanation: 'Prints a one-time report of CPU, memory, network, and disk I/O across running containers.',
        tip: 'Drop --no-stream to monitor container memory leaks live in real time.',
        tags: ['monitoring', 'inspect'],
      },
      {
        text: 'docker version',
        title: 'Check client & daemon',
        explanation: 'Shows exact versions for both the Docker CLI client and the running Engine server.',
        tip: 'Quickest way to confirm whether the Docker daemon is actually running.',
        tags: ['inspect', 'basics'],
      },
    ],
    medium: [
      {
        text: 'docker run -d -p 3000:3000 --name api api:dev',
        title: 'Run detached with port map',
        explanation: 'Starts a container in background (-d) forwarding host port 3000 to container port 3000.',
        tip: 'Remember port order is HOST:CONTAINER—always left side on your machine.',
        tags: ['run', 'networking'],
      },
      {
        text: 'docker exec -it api sh',
        title: 'Open interactive shell',
        explanation: 'Attaches a live terminal (-it) running sh inside an already running container.',
        tip: 'Alpine images include sh rather than bash; Debian/Ubuntu images usually have bash.',
        tags: ['debugging', 'shell'],
      },
      {
        text: 'docker compose up -d --build',
        title: 'Rebuild and start stack',
        explanation: 'Rebuilds service images and starts all Compose services in detached background mode.',
        tip: 'Use docker compose up -d api to rebuild or restart only a single service.',
        tags: ['compose', 'workflow'],
      },
      {
        text: 'docker compose down -v',
        title: 'Stop stack & wipe volumes',
        explanation: 'Stops and removes Compose containers, networks, and named volumes for a clean slate.',
        tip: 'Be careful with -v on local databases—it permanently erases persisted DB data.',
        tags: ['compose', 'cleanup'],
      },
      {
        text: 'docker run --rm -v $(pwd):/app -w /app node:22 npm test',
        title: 'Run ephemeral test container',
        explanation: 'Mounts current folder into /app, runs npm test inside Node 22, and deletes the container.',
        tip: 'Great for testing against a specific runtime version without polluting your host.',
        tags: ['volumes', 'testing'],
      },
      {
        text: 'docker logs -f --tail 100 api',
        title: 'Follow recent logs',
        explanation: 'Prints the last 100 log lines and continues streaming new output until Ctrl+C.',
        tip: 'Add --timestamps (-t) when correlating errors across multiple services.',
        tags: ['logs', 'debugging'],
      },
      {
        text: 'docker cp api:/app/report.csv ./report.csv',
        title: 'Copy file from container',
        explanation: 'Extracts a generated file from inside the running container onto your local machine.',
        tip: 'Reverse the arguments to push a quick config file into a container.',
        tags: ['files', 'debugging'],
      },
      {
        text: 'docker network create app-net',
        title: 'Create isolated network',
        explanation: 'Creates a user-defined bridge network so containers resolve each other by container name.',
        tip: 'Compose automatically creates one isolated network per project.',
        tags: ['networking', 'setup'],
      },
      {
        text: 'docker volume ls',
        title: 'List persistent volumes',
        explanation: 'Shows all Docker-managed volumes storing database files, caches, or uploads.',
        tip: 'Use docker volume inspect <name> to see mount points and driver metadata.',
        tags: ['volumes', 'inspect'],
      },
      {
        text: 'docker compose logs -f db api',
        title: 'Stream multiple services',
        explanation: 'Interleaves live color-coded log streams from both db and api services in one terminal.',
        tip: 'Helps spot race conditions when an API starts before Postgres finishes booting.',
        tags: ['compose', 'logs'],
      },
      {
        text: 'docker tag api:dev ghcr.io/org/api:1.0.0',
        title: 'Tag image for registry',
        explanation: 'Assigns a remote registry namespace and semantic version tag to a local image.',
        tip: 'Always tag releases immutably (SHA or semver) so rollbacks stay predictable.',
        tags: ['registry', 'release'],
      },
      {
        text: 'docker history --no-trunc api:dev',
        title: 'Inspect image layers',
        explanation: 'Shows every Dockerfile instruction and the exact byte size each layer adds to the image.',
        tip: 'Combine COPY package*.json before source code so npm install stays cached.',
        tags: ['optimization', 'images'],
      },
    ],
    hard: [
      {
        text: 'docker buildx build --platform linux/amd64,linux/arm64 --push -t org/app:1.0 .',
        title: 'Multi-arch build & push',
        explanation: 'Cross-compiles a single manifest supporting both Intel/AMD and ARM servers and pushes it.',
        tip: 'Prevents "exec format error" when shipping from Apple Silicon Macs to Linux clouds.',
        tags: ['buildx', 'release'],
      },
      {
        text: 'docker compose -f compose.yml -f compose.prod.yml up -d --remove-orphans',
        title: 'Layered prod deploy',
        explanation: 'Merges base and production Compose overrides while removing retired service containers.',
        tip: 'Use docker compose config to verify the merged YAML before deploying.',
        tags: ['compose', 'production'],
      },
      {
        text: "docker inspect --format='{{.State.Health.Status}}' api",
        title: 'Query healthcheck state',
        explanation: 'Prints the exact health status (starting, healthy, unhealthy) using a Go template filter.',
        tip: 'Ideal inside CI pipelines to wait until a container is ready before running smoke tests.',
        tags: ['health', 'ci'],
      },
      {
        text: 'docker run -d --restart unless-stopped --env-file .env.prod -p 8080:80 nginx:alpine',
        title: 'Resilient daemon run',
        explanation: 'Launches Nginx with auto-restart policy and injects production secrets from an env file.',
        tip: 'unless-stopped restarts on crashes and reboots, but respects manual docker stop.',
        tags: ['production', 'reliability'],
      },
      {
        text: 'docker system prune -af --volumes',
        title: 'Deep disk reclamation',
        explanation: 'Removes all stopped containers, unused networks, dangling/unused images, and unused volumes.',
        tip: 'Run docker system df first to preview how much space will actually be reclaimed.',
        tags: ['cleanup', 'disk'],
      },
      {
        text: 'docker image prune -a --filter "until=168h"',
        title: 'Age-based image cleanup',
        explanation: 'Deletes unused container images older than 7 days (168 hours) to keep recent cache warm.',
        tip: 'Safer than pruning everything because active rollback images stay local.',
        tags: ['cleanup', 'automation'],
      },
      {
        text: 'docker build --no-cache --progress=plain -t api:debug .',
        title: 'Unbuffered clean build',
        explanation: 'Forces every Dockerfile step to rebuild fresh and prints complete raw stdout logs.',
        tip: 'Essential when debugging flaky dependency installs or hidden BuildKit errors.',
        tags: ['build', 'debugging'],
      },
      {
        text: 'docker run --rm --read-only --tmpfs /tmp --user 1000:1000 api:prod',
        title: 'Hardened read-only run',
        explanation: 'Runs as non-root UID 1000 with an immutable root filesystem and writable in-memory /tmp.',
        tip: 'Limits blast radius dramatically if an attacker exploits a vulnerability in the app.',
        tags: ['security', 'production'],
      },
      {
        text: 'docker network inspect backend --format "{{range .Containers}}{{.Name}} {{end}}"',
        title: 'List network members',
        explanation: 'Outputs the names of every container currently attached to the backend bridge network.',
        tip: 'Fast way to diagnose why two services cannot reach each other by hostname.',
        tags: ['networking', 'debugging'],
      },
      {
        text: 'docker compose exec -T db pg_dump -U postgres app > backup.sql',
        title: 'Export Postgres dump',
        explanation: 'Streams a SQL dump from the Compose Postgres container straight into a local backup file.',
        tip: '-T disables pseudo-TTY allocation so redirected output never contains control chars.',
        tags: ['compose', 'database'],
      },
      {
        text: 'docker run --rm -m 512m --cpus="1.0" api:prod',
        title: 'Cap CPU and memory',
        explanation: 'Enforces a hard 512 MB RAM ceiling and 1 CPU core limit to prevent noisy-neighbor spikes.',
        tip: 'Pair memory limits with graceful OOM alerting in production orchestrators.',
        tags: ['performance', 'limits'],
      },
      {
        text: 'docker save api:1.0.0 | gzip > api-1.0.0.tar.gz',
        title: 'Export air-gapped image',
        explanation: 'Serializes a container image into a compressed tarball for offline transfer or archiving.',
        tip: 'Restore it on another host using docker load < api-1.0.0.tar.gz.',
        tags: ['images', 'offline'],
      },
    ],
  },
  sql: {
    easy: [
      {
        text: 'SELECT name, email FROM users WHERE active = true;',
        title: 'Filter selected columns',
        explanation: 'Reads only name and email for active users instead of fetching every column.',
        tip: 'Avoiding SELECT * reduces network payload and prevents breaking app code on schema changes.',
        tags: ['select', 'basics'],
      },
      {
        text: 'SELECT id, title FROM tasks ORDER BY created_at DESC LIMIT 10;',
        title: 'Latest 10 records',
        explanation: 'Sorts tasks newest-first and returns only the top 10 rows for fast feeds or pagination.',
        tip: 'Index created_at when sorting large tables so Postgres skips a full sort.',
        tags: ['sorting', 'pagination'],
      },
      {
        text: "INSERT INTO users (name, email) VALUES ('Asha', 'asha@example.com');",
        title: 'Insert a new row',
        explanation: 'Creates a single user record by explicitly mapping column names to literal values.',
        tip: 'Always list column names explicitly so future column additions never break the query.',
        tags: ['crud', 'write'],
      },
      {
        text: 'UPDATE users SET active = false WHERE id = 42;',
        title: 'Update matching row',
        explanation: 'Marks user 42 inactive. The WHERE clause restricts the change to one row.',
        tip: 'Always run a matching SELECT with the same WHERE clause before running UPDATE in prod.',
        tags: ['crud', 'safety'],
      },
      {
        text: 'DELETE FROM sessions WHERE expires_at < NOW();',
        title: 'Purge expired rows',
        explanation: 'Removes session records whose expiration timestamp is earlier than the current time.',
        tip: 'For millions of rows, delete in smaller batches to avoid long table locks.',
        tags: ['crud', 'cleanup'],
      },
      {
        text: 'SELECT COUNT(*) AS total_orders FROM orders;',
        title: 'Count rows with alias',
        explanation: 'Counts all rows in orders and labels the result column total_orders.',
        tip: 'COUNT(col) skips NULL values, whereas COUNT(*) counts every row.',
        tags: ['aggregate', 'basics'],
      },
      {
        text: 'SELECT DISTINCT country FROM customers WHERE country IS NOT NULL;',
        title: 'Unique non-null values',
        explanation: 'Returns each unique customer country once while filtering out missing NULL entries.',
        tip: 'Use IS NULL / IS NOT NULL—comparing with = NULL never evaluates to true in SQL.',
        tags: ['filter', 'nulls'],
      },
      {
        text: 'SELECT * FROM products WHERE price BETWEEN 20 AND 100;',
        title: 'Inclusive range query',
        explanation: 'Matches products with price greater than or equal to 20 and less than or equal to 100.',
        tip: 'For timestamps, prefer >= start AND < end to avoid double-counting midnight boundaries.',
        tags: ['filter', 'ranges'],
      },
      {
        text: 'CREATE TABLE tasks (id SERIAL PRIMARY KEY, title TEXT NOT NULL);',
        title: 'Define a table',
        explanation: 'Creates a tasks table with an auto-incrementing primary key and required title text.',
        tip: 'Add NOT NULL constraints by default unless a missing value has a real domain meaning.',
        tags: ['schema', 'ddl'],
      },
      {
        text: "SELECT id, email FROM users WHERE email ILIKE '%@gmail.com';",
        title: 'Case-insensitive match',
        explanation: 'Finds Gmail accounts ignoring letter casing using PostgreSQL’s ILIKE operator.',
        tip: 'Leading wildcards (%) prevent standard B-tree index usage on very large tables.',
        tags: ['filter', 'postgres'],
      },
      {
        text: 'SELECT name FROM users WHERE id IN (3, 7, 12);',
        title: 'Match set of values',
        explanation: 'Cleaner, shorter alternative to chaining multiple OR id = ... conditions.',
        tip: 'Keep IN lists reasonably sized or pass an array parameter in PostgreSQL (= ANY($1)).',
        tags: ['filter', 'basics'],
      },
      {
        text: 'SELECT id, title FROM tasks OFFSET 20 LIMIT 10;',
        title: 'Offset pagination',
        explanation: 'Skips the first 20 rows and returns the next 10 (page 3 at size 10).',
        tip: 'Deep OFFSET scans get slow; switch to cursor/keyset pagination on large tables.',
        tags: ['pagination', 'basics'],
      },
    ],
    medium: [
      {
        text: 'SELECT u.name, COUNT(o.id) FROM users u JOIN orders o ON o.user_id = u.id GROUP BY u.name;',
        title: 'Aggregate across join',
        explanation: 'Joins users to their orders and counts how many orders each user has placed.',
        tip: 'Switch JOIN to LEFT JOIN if you also want users with 0 orders included.',
        tags: ['join', 'group-by'],
      },
      {
        text: 'SELECT category, AVG(price) AS avg_price FROM products GROUP BY category HAVING AVG(price) > 100;',
        title: 'Filter grouped results',
        explanation: 'Groups products by category and keeps only categories whose average price exceeds 100.',
        tip: 'WHERE filters rows before grouping; HAVING filters groups after aggregation.',
        tags: ['aggregate', 'having'],
      },
      {
        text: 'CREATE INDEX idx_users_email ON users (email);',
        title: 'Add lookup index',
        explanation: 'Builds a B-tree index on users.email to turn full table scans into fast O(log n) lookups.',
        tip: 'Indexes speed up reads but add slight overhead on INSERT and UPDATE writes.',
        tags: ['indexes', 'performance'],
      },
      {
        text: 'ALTER TABLE users ADD COLUMN last_login TIMESTAMPTZ;',
        title: 'Add timezone column',
        explanation: 'Adds a nullable timezone-aware timestamp column to track each user’s last login.',
        tip: 'Always prefer TIMESTAMPTZ over plain TIMESTAMP so UTC offsets never drift.',
        tags: ['schema', 'migration'],
      },
      {
        text: 'SELECT u.id, COALESCE(SUM(o.total), 0) AS spend FROM users u LEFT JOIN orders o ON o.user_id = u.id GROUP BY u.id;',
        title: 'Default nulls with COALESCE',
        explanation: 'Includes users with zero orders and converts NULL sums cleanly into 0.',
        tip: 'COALESCE returns the first non-null argument left to right.',
        tags: ['join', 'nulls'],
      },
      {
        text: 'INSERT INTO tags (slug) VALUES (\'sql\') ON CONFLICT (slug) DO NOTHING;',
        title: 'Idempotent insert',
        explanation: 'Inserts the tag if new, or silently skips instead of raising a unique violation error.',
        tip: 'Use DO UPDATE SET ... (upsert) when you want to refresh existing columns on conflict.',
        tags: ['upsert', 'postgres'],
      },
      {
        text: 'UPDATE accounts SET balance = balance - 50 WHERE id = 7 RETURNING balance;',
        title: 'Return modified row',
        explanation: 'Subtracts 50 atomically and returns the updated balance in the same database round trip.',
        tip: 'RETURNING eliminates a follow-up SELECT query and avoids race conditions.',
        tags: ['write', 'postgres'],
      },
      {
        text: 'SELECT status, COUNT(*) FILTER (WHERE total > 100) AS big FROM orders GROUP BY status;',
        title: 'Conditional aggregation',
        explanation: 'Counts high-value orders per status using PostgreSQL’s concise FILTER clause.',
        tip: 'Cleaner and more readable than SUM(CASE WHEN total > 100 THEN 1 ELSE 0 END).',
        tags: ['aggregate', 'analytics'],
      },
      {
        text: "SELECT DATE_TRUNC('day', created_at) AS day, COUNT(*) FROM events GROUP BY 1 ORDER BY 1;",
        title: 'Daily time-series bucket',
        explanation: 'Rounds event timestamps down to the start of each day to count daily activity.',
        tip: 'Swap day for week, month, or hour to change chart granularity instantly.',
        tags: ['dates', 'analytics'],
      },
      {
        text: 'EXPLAIN ANALYZE SELECT * FROM orders WHERE user_id = 42;',
        title: 'Profile query plan',
        explanation: 'Executes the query and prints actual timing, row estimates, and whether an index was used.',
        tip: 'Watch for "Seq Scan" on large tables—it usually signals a missing index.',
        tags: ['performance', 'debugging'],
      },
      {
        text: 'SELECT name FROM users u WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.user_id = u.id);',
        title: 'Find unmatched rows',
        explanation: 'Anti-join pattern returning users who have never placed an order.',
        tip: 'NOT EXISTS handles NULLs safely, unlike NOT IN which can return zero rows unexpectedly.',
        tags: ['subquery', 'patterns'],
      },
      {
        text: 'ALTER TABLE orders ADD CONSTRAINT fk_user FOREIGN KEY (user_id) REFERENCES users (id);',
        title: 'Enforce referential integrity',
        explanation: 'Guarantees every order references a valid existing user row at the database layer.',
        tip: 'Remember to index foreign key columns manually in Postgres for fast joins and deletes.',
        tags: ['schema', 'integrity'],
      },
    ],
    hard: [
      {
        text: 'SELECT id, team, ROW_NUMBER() OVER (PARTITION BY team ORDER BY score DESC) AS rank FROM players;',
        title: 'Rank within groups',
        explanation: 'Assigns a sequential rank per team ordered by highest score without collapsing rows.',
        tip: 'Use DENSE_RANK() instead of ROW_NUMBER() if tied scores should share the same rank.',
        tags: ['window', 'analytics'],
      },
      {
        text: 'CREATE UNIQUE INDEX CONCURRENTLY idx_orders_ref ON orders (reference) WHERE deleted_at IS NULL;',
        title: 'Zero-downtime partial index',
        explanation: 'Builds a unique index only on non-deleted orders without blocking concurrent writes.',
        tip: 'Partial indexes save disk space and allow soft-deleted rows to reuse old identifiers.',
        tags: ['indexes', 'production'],
      },
      {
        text: "SELECT * FROM events WHERE payload->>'type' = 'click' AND created_at >= CURRENT_DATE - 7;",
        title: 'Filter JSONB field',
        explanation: 'Extracts the nested text value of payload.type with ->> and scopes to the last 7 days.',
        tip: 'Add a GIN index on payload to accelerate arbitrary JSONB containment queries (@>).',
        tags: ['jsonb', 'postgres'],
      },
      {
        text: 'WITH active AS (SELECT id FROM users WHERE active) SELECT COUNT(*) FROM orders WHERE user_id IN (SELECT id FROM active);',
        title: 'Composable CTE query',
        explanation: 'Names an intermediate result set (active) to keep multi-step analytical SQL readable.',
        tip: 'In Postgres 12+, non-recursive CTEs are inlined and optimized automatically.',
        tags: ['cte', 'readability'],
      },
      {
        text: "BEGIN; UPDATE stock SET qty = qty - 1 WHERE sku = 'A-100' AND qty > 0; COMMIT;",
        title: 'Atomic guarded transaction',
        explanation: 'Wraps inventory decrement inside a transaction with a guard preventing negative stock.',
        tip: 'Check affected row count === 1 in application code to detect out-of-stock races.',
        tags: ['transactions', 'concurrency'],
      },
      {
        text: 'SELECT day, rev, SUM(rev) OVER (ORDER BY day ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) FROM daily_sales;',
        title: 'Running cumulative total',
        explanation: 'Computes a running sum of revenue up to each day alongside the daily value.',
        tip: 'Specify ROWS explicitly when you want exact row-based frames rather than peer-grouped RANGE.',
        tags: ['window', 'finance'],
      },
      {
        text: 'SELECT user_id, created_at, LAG(created_at) OVER (PARTITION BY user_id ORDER BY created_at) AS prev_at FROM logins;',
        title: 'Compare previous row',
        explanation: 'Peeks at each user’s previous login timestamp so you can compute session gaps.',
        tip: 'Use LEAD() to look forward to the next row instead of backward.',
        tags: ['window', 'analytics'],
      },
      {
        text: 'SELECT DISTINCT ON (user_id) user_id, status, created_at FROM jobs ORDER BY user_id, created_at DESC;',
        title: 'Latest row per group',
        explanation: 'PostgreSQL extension that keeps only the first row per user_id—the newest job here.',
        tip: 'The leftmost ORDER BY column must match the column inside DISTINCT ON (...).',
        tags: ['postgres', 'optimization'],
      },
      {
        text: 'DELETE FROM logs WHERE id IN (SELECT id FROM logs ORDER BY created_at LIMIT 1000);',
        title: 'Batched log pruning',
        explanation: 'Deletes the oldest 1,000 log entries in one bounded transaction to prevent lock spikes.',
        tip: 'Loop this batch delete in a maintenance job rather than wiping millions of rows at once.',
        tags: ['cleanup', 'production'],
      },
      {
        text: "SELECT pg_size_pretty(pg_total_relation_size('orders')) AS disk_usage;",
        title: 'Check table + index size',
        explanation: 'Reports human-readable total disk footprint of orders including TOAST and all indexes.',
        tip: 'Compare pg_relation_size vs pg_indexes_size to spot bloated or duplicate indexes.',
        tags: ['ops', 'postgres'],
      },
      {
        text: 'SELECT id FROM jobs WHERE status = \'pending\' ORDER BY priority DESC LIMIT 1 FOR UPDATE SKIP LOCKED;',
        title: 'Concurrent job queue pop',
        explanation: 'Safely claims one pending job across parallel workers without waiting on locked rows.',
        tip: 'SKIP LOCKED turns Postgres into a rock-solid work queue with zero extra infrastructure.',
        tags: ['concurrency', 'architecture'],
      },
      {
        text: "SELECT * FROM articles WHERE to_tsvector('english', title) @@ plainto_tsquery('english', 'react hooks');",
        title: 'Full-text search query',
        explanation: 'Matches stemmed English words using PostgreSQL built-in full-text search vectors.',
        tip: 'Store a generated tsvector column backed by a GIN index for millisecond searches.',
        tags: ['search', 'postgres'],
      },
    ],
  },
  code: {
    js: {
      easy: [
        {
          text: 'const total = items.length;',
          title: 'Read array length',
          explanation: 'Stores the element count of items in an immutable binding using const.',
          tip: 'Default to const everywhere; only reach for let when a value truly needs reassignment.',
          tags: ['basics', 'arrays'],
        },
        {
          text: 'const user = { name: "Asha", role: "dev" };',
          title: 'Object literal',
          explanation: 'Creates a key-value object literal holding structured properties for a user.',
          tip: 'Use property shorthand ({ name, role }) when variable names match object keys.',
          tags: ['basics', 'objects'],
        },
        {
          text: 'const { name, email } = user;',
          title: 'Object destructuring',
          explanation: 'Extracts name and email directly from user into standalone local constants.',
          tip: 'Rename inline with const { name: userName } = user or add defaults (= "Guest").',
          tags: ['es6', 'syntax'],
        },
        {
          text: 'function add(a: number, b: number): number { return a + b; }',
          title: 'Typed function',
          explanation: 'Declares a function with explicit TypeScript parameter and return type annotations.',
          tip: 'Explicit return types catch accidental missing returns inside complex branches.',
          tags: ['typescript', 'functions'],
        },
        {
          text: 'const label = isOnline ? "Online" : "Offline";',
          title: 'Ternary expression',
          explanation: 'Evaluates to one of two values inline based on a boolean condition.',
          tip: 'Avoid nesting ternaries deeply—switch to an early return or map object instead.',
          tags: ['syntax', 'conditionals'],
        },
        {
          text: 'const merged = { ...defaults, ...overrides };',
          title: 'Object spread merge',
          explanation: 'Creates a shallow copy where properties in overrides take precedence over defaults.',
          tip: 'Spread is shallow—nested objects still share references with the originals.',
          tags: ['es6', 'immutability'],
        },
        {
          text: 'const greeting = `Hello, ${user.name}!`;',
          title: 'Template literal',
          explanation: 'Interpolates expressions directly inside backticks without manual string concatenation.',
          tip: 'Template literals also preserve newlines natively for multi-line strings.',
          tags: ['strings', 'es6'],
        },
        {
          text: 'export const MAX_RETRIES = 3;',
          title: 'Named constant export',
          explanation: 'Shares a configuration constant cleanly across modules using ES module syntax.',
          tip: 'Prefer named exports for better IDE autocomplete and refactor safety.',
          tags: ['modules', 'conventions'],
        },
        {
          text: 'if (!items.length) return [];',
          title: 'Early guard clause',
          explanation: 'Exits immediately on empty input to keep the main logic flat and easy to read.',
          tip: 'Guard clauses eliminate deep nested if/else pyramids.',
          tags: ['clean-code', 'control-flow'],
        },
        {
          text: 'const port = Number(process.env.PORT ?? 3000);',
          title: 'Nullish fallback',
          explanation: 'Uses 3000 only when PORT is null or undefined—not when it is 0 or empty string.',
          tip: 'Prefer ?? over || whenever 0, false, or "" are valid values.',
          tags: ['operators', 'config'],
        },
        {
          text: 'import { useEffect, useState } from "react";',
          title: 'React hook imports',
          explanation: 'Imports core state and lifecycle hooks from React using named ES imports.',
          tip: 'Group external library imports above relative local imports for cleaner diffs.',
          tags: ['react', 'modules'],
        },
        {
          text: 'console.error("Failed to save:", err);',
          title: 'Log structured error',
          explanation: 'Writes errors to stderr while preserving the full stack trace object for debugging.',
          tip: 'Avoid stringifying Error objects—passing err directly keeps the stack inspectable.',
          tags: ['debugging', 'basics'],
        },
      ],
      medium: [
        {
          text: 'const doubled = numbers.map((n) => n * 2);',
          title: 'Transform array with map',
          explanation: 'Returns a brand-new array applying the callback to every item without mutating numbers.',
          tip: 'Use map when input and output lengths match; use filter to drop items.',
          tags: ['arrays', 'functional'],
        },
        {
          text: 'const activeUsers = users.filter((u) => u.active);',
          title: 'Filter array subset',
          explanation: 'Builds a new array containing only users whose active property is truthy.',
          tip: 'TypeScript narrows types automatically when you pass a type predicate guard.',
          tags: ['arrays', 'functional'],
        },
        {
          text: 'const total = cart.reduce((sum, item) => sum + item.price, 0);',
          title: 'Aggregate with reduce',
          explanation: 'Folds an array into a single total value starting from the initial accumulator 0.',
          tip: 'Always pass the initial value (0) so reduce never throws on an empty array.',
          tags: ['arrays', 'functional'],
        },
        {
          text: 'const [count, setCount] = useState<number>(0);',
          title: 'Typed React state',
          explanation: 'Declares reactive component state initialized to 0 with an explicit numeric type.',
          tip: 'Use functional updates setCount((c) => c + 1) when deriving from previous state.',
          tags: ['react', 'typescript'],
        },
        {
          text: 'const res = await fetch("/api/users", { signal });',
          title: 'Abortable async fetch',
          explanation: 'Sends an HTTP request wired to an AbortSignal so stale requests can be canceled.',
          tip: 'Remember fetch only rejects on network errors—always check res.ok for HTTP 4xx/5xx.',
          tags: ['async', 'http'],
        },
        {
          text: 'const unique = Array.from(new Set(tags));',
          title: 'Deduplicate array',
          explanation: 'Uses a Set to drop duplicate primitive values while keeping insertion order.',
          tip: 'Shorthand alternative: [...new Set(tags)].',
          tags: ['collections', 'patterns'],
        },
        {
          text: 'try { await save(data); } catch (err) { logError(err); }',
          title: 'Async error boundary',
          explanation: 'Catches rejected promises from save() so failures can be reported gracefully.',
          tip: 'In TypeScript strict mode, caught err has type unknown—narrow before accessing .message.',
          tags: ['async', 'error-handling'],
        },
        {
          text: 'const byId = new Map(users.map((u) => [u.id, u]));',
          title: 'Index array into Map',
          explanation: 'Converts an array into an O(1) lookup table keyed by user ID.',
          tip: 'Beats repeated users.find(...) calls inside loops (O(n) vs O(n^2)).',
          tags: ['collections', 'performance'],
        },
        {
          text: 'const safe = JSON.parse(raw) as UserPayload;',
          title: 'Parse JSON payload',
          explanation: 'Converts a raw JSON string into a structured JavaScript object.',
          tip: 'Always wrap JSON.parse in try/catch and validate untrusted payloads with Zod.',
          tags: ['json', 'typescript'],
        },
        {
          text: 'const city = user.address?.city ?? "Unknown";',
          title: 'Optional chaining',
          explanation: 'Safely traverses nested properties without throwing if address is null or undefined.',
          tip: 'Combine ?. with ?? to express clean fallback values in a single expression.',
          tags: ['operators', 'safety'],
        },
        {
          text: 'const [first, ...rest] = queue;',
          title: 'Head/tail destructuring',
          explanation: 'Splits an array into its first element and a shallow copy of the remaining items.',
          tip: 'Useful for immutable queue updates without calling mutating shift().',
          tags: ['arrays', 'es6'],
        },
        {
          text: 'const data = await Promise.all([getUser(), getPrefs()]);',
          title: 'Parallel async fetches',
          explanation: 'Runs independent promises concurrently and resolves once all finish.',
          tip: 'Use Promise.allSettled when one failure should not cancel the other results.',
          tags: ['async', 'performance'],
        },
      ],
      hard: [
        {
          text: 'type Result<T> = { ok: true; value: T } | { ok: false; error: Error };',
          title: 'Discriminated union Result',
          explanation: 'Models success and failure explicitly in the type system without relying on thrown exceptions.',
          tip: 'Checking if (res.ok) narrows the union automatically in TypeScript.',
          tags: ['typescript', 'architecture'],
        },
        {
          text: 'const pipe = (...fns: Fn[]) => (x: unknown) => fns.reduce((v, f) => f(v), x);',
          title: 'Function composition pipe',
          explanation: 'Chains unary functions left to right so data flows cleanly through each transform.',
          tip: 'Reduces nested calls like c(b(a(x))) into readable pipe(a, b, c)(x).',
          tags: ['functional', 'patterns'],
        },
        {
          text: 'const clean = Object.fromEntries(Object.entries(obj).filter(([, v]) => v != null));',
          title: 'Strip nullish object keys',
          explanation: 'Filters out entries whose value is null or undefined and rebuilds a clean object.',
          tip: 'Handy before sending PATCH payloads or URL query parameters to an API.',
          tags: ['objects', 'patterns'],
        },
        {
          text: 'useEffect(() => { const id = setInterval(tick, 1000); return () => clearInterval(id); }, []);',
          title: 'Interval with cleanup',
          explanation: 'Starts a 1-second timer on mount and clears it on unmount to prevent memory leaks.',
          tip: 'Missing cleanup functions cause duplicate timers under React StrictMode.',
          tags: ['react', 'lifecycle'],
        },
        {
          text: 'const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));',
          title: 'Promisified delay helper',
          explanation: 'Wraps setTimeout in a typed Promise so async code can pause cleanly with await wait(500).',
          tip: 'Useful for retry backoff loops or end-to-end test stabilization.',
          tags: ['async', 'typescript'],
        },
        {
          text: 'export const selectUser = (s: RootState) => s.auth?.user ?? null;',
          title: 'Safe store selector',
          explanation: 'Centralizes state access so UI components stay decoupled from store nesting changes.',
          tip: 'Selectors also make memoization and unit testing straightforward.',
          tags: ['architecture', 'typescript'],
        },
        {
          text: 'const debounce = <T extends unknown[]>(fn: (...a: T) => void, ms: number) => { let t: ReturnType<typeof setTimeout>; return (...a: T) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };',
          title: 'Typed debounce utility',
          explanation: 'Delays executing fn until ms milliseconds pass with no new calls, preserving argument types.',
          tip: 'Essential for search inputs and resize listeners to avoid spamming APIs.',
          tags: ['performance', 'typescript'],
        },
        {
          text: 'const groupBy = <T, K extends string>(xs: T[], fn: (x: T) => K) => xs.reduce((m, x) => ((m[fn(x)] ??= []).push(x), m), {} as Record<K, T[]>);',
          title: 'Generic groupBy helper',
          explanation: 'Buckets an array into a typed dictionary using a key-selector callback.',
          tip: 'Logical nullish assignment (??=) initializes missing bucket arrays concisely.',
          tags: ['generics', 'functional'],
        },
        {
          text: 'export type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K] };',
          title: 'Recursive mapped type',
          explanation: 'Makes every property and nested sub-property of T optional recursively at compile time.',
          tip: 'Great for typing nested patch updates or mock test fixtures.',
          tags: ['typescript', 'generics'],
        },
        {
          text: 'const memo = new WeakMap<object, number>();',
          title: 'GC-friendly WeakMap cache',
          explanation: 'Caches derived metadata per object reference without preventing garbage collection.',
          tip: 'Unlike Map, WeakMap keys are weakly held so memory frees automatically when objects drop.',
          tags: ['performance', 'memory'],
        },
        {
          text: 'const assertNever = (x: never): never => { throw new Error(`Unhandled: ${x}`); };',
          title: 'Exhaustiveness check',
          explanation: 'Forces a TypeScript compile error if a switch statement forgets a new union branch.',
          tip: 'Place assertNever(val) in default: to make state machines refactor-proof.',
          tags: ['typescript', 'safety'],
        },
        {
          text: 'const controller = new AbortController(); setTimeout(() => controller.abort(), 5000);',
          title: 'Request timeout guard',
          explanation: 'Cancels hanging async operations automatically if they exceed 5 seconds.',
          tip: 'Modern runtimes also support AbortSignal.timeout(5000) directly.',
          tags: ['async', 'reliability'],
        },
      ],
    },
    python: {
      easy: [
        {
          text: 'print(f"Hello, {name}! Score: {score}")',
          title: 'Formatted f-string',
          explanation: 'Embeds Python variables directly inside string output cleanly and fast.',
          tip: 'Add :.2f inside braces to format floats to two decimal places.',
          tags: ['strings', 'basics'],
        },
        {
          text: 'numbers = [1, 2, 3, 4, 5]',
          title: 'List literal',
          explanation: 'Creates an ordered, mutable Python list holding five integers.',
          tip: 'Use a tuple (1, 2, 3) when the sequence should stay immutable.',
          tags: ['collections', 'basics'],
        },
        {
          text: 'for idx, item in enumerate(items):',
          title: 'Loop with index',
          explanation: 'Iterates through items while unpacking both the zero-based index and current value.',
          tip: 'Pass start=1 to enumerate(items, start=1) for human-friendly numbering.',
          tags: ['loops', 'idiomatic'],
        },
        {
          text: 'def greet(name: str) -> str: return f"Hi, {name}"',
          title: 'Typed function def',
          explanation: 'Defines a Python function with type hints for both parameter and return value.',
          tip: 'Type hints power IDE autocomplete and static checking via mypy or pyright.',
          tags: ['functions', 'typing'],
        },
        {
          text: 'email = user.get("email", "unknown")',
          title: 'Safe dict lookup',
          explanation: 'Returns the email value if present or falls back to "unknown" without KeyError.',
          tip: 'Prefer .get() over user["email"] whenever a key might be optional.',
          tags: ['dicts', 'safety'],
        },
        {
          text: 'unique = list(set(tags))',
          title: 'Drop duplicates',
          explanation: 'Converts tags to a set to remove duplicate values and back to a list.',
          tip: 'Use list(dict.fromkeys(tags)) if preserving original order matters.',
          tags: ['collections', 'basics'],
        },
        {
          text: 'if x > 0 and x < 100: print("in range")',
          title: 'Conditional check',
          explanation: 'Executes the body only when both bounds evaluate true.',
          tip: 'In Python you can write this even cleaner as 0 < x < 100.',
          tags: ['conditionals', 'basics'],
        },
        {
          text: 'full_path = Path("data") / "users.json"',
          title: 'Join paths safely',
          explanation: 'Builds an OS-independent path using pathlib’s overloaded / operator.',
          tip: 'Prefer pathlib.Path over manual string concatenation or os.path.join.',
          tags: ['files', 'stdlib'],
        },
        {
          text: 'name, role = ("Asha", "engineer")',
          title: 'Tuple unpacking',
          explanation: 'Assigns multiple elements from a tuple to separate variables in one line.',
          tip: 'Also works cleanly for swapping two variables: a, b = b, a.',
          tags: ['syntax', 'basics'],
        },
        {
          text: 'text = ", ".join(words)',
          title: 'Join strings efficiently',
          explanation: 'Combines an iterable of strings separated by commas in O(n) time.',
          tip: 'Always prefer .join() over adding strings repeatedly inside a loop.',
          tags: ['strings', 'idiomatic'],
        },
        {
          text: 'is_empty = not len(items)',
          title: 'Check empty collection',
          explanation: 'Checks whether items contains zero elements.',
          tip: 'Most Pythonic form is simply if not items: — it works for lists, dicts, sets, and strings.',
          tags: ['idiomatic', 'basics'],
        },
        {
          text: 'if __name__ == "__main__": main()',
          title: 'Script entry guard',
          explanation: 'Ensures main() runs only when executed directly, not when imported as a module.',
          tip: 'Keeps utility scripts safely reusable in tests and other packages.',
          tags: ['modules', 'conventions'],
        },
      ],
      medium: [
        {
          text: 'squares = [n ** 2 for n in range(10) if n % 2 == 0]',
          title: 'List comprehension',
          explanation: 'Builds a list of squared even numbers in one concise, fast expression.',
          tip: 'Use parentheses instead of brackets for a lazy generator expression that saves memory.',
          tags: ['comprehensions', 'idiomatic'],
        },
        {
          text: 'with open("data.json", encoding="utf-8") as f: data = json.load(f)',
          title: 'Context-managed file read',
          explanation: 'Opens UTF-8 JSON safely and guarantees the file handle closes even on exceptions.',
          tip: 'Always pass encoding="utf-8" explicitly so scripts behave identically across OSes.',
          tags: ['files', 'json'],
        },
        {
          text: 'def fetch(url: str, retries: int = 3) -> dict[str, object]:',
          title: 'Default arg with hints',
          explanation: 'Declares a typed function with a safe immutable default parameter.',
          tip: 'Never use mutable defaults like items=[] — use items: list | None = None instead.',
          tags: ['functions', 'typing'],
        },
        {
          text: 'from collections import defaultdict, Counter',
          title: 'Import smart collections',
          explanation: 'Brings in auto-initializing dicts and frequency counters from the standard library.',
          tip: 'Counter(words).most_common(5) gives top frequencies in one line.',
          tags: ['stdlib', 'collections'],
        },
        {
          text: 'counts = Counter(log.level for log in logs)',
          title: 'Count with generator',
          explanation: 'Tallies occurrences of each log level in a single pass with minimal memory.',
          tip: 'Generators avoid building a temporary full list just to count items.',
          tags: ['stdlib', 'performance'],
        },
        {
          text: 'for name, score in zip(names, scores, strict=True):',
          title: 'Zip parallel iterables',
          explanation: 'Pairs elements from two lists and raises ValueError if their lengths mismatch.',
          tip: 'strict=True (Python 3.10+) catches silent truncation bugs immediately.',
          tags: ['loops', 'safety'],
        },
        {
          text: 'grouped: dict[str, list[str]] = defaultdict(list)',
          title: 'Auto-bucket dictionary',
          explanation: 'Automatically creates an empty list when accessing a new key for grouping.',
          tip: 'Eliminates repetitive if key not in d: d[key] = [] boilerplate.',
          tags: ['collections', 'patterns'],
        },
        {
          text: 'print(f"{name!r} scored {score:.2f}")',
          title: 'Debug repr formatting',
          explanation: 'Uses !r to print the unambiguous repr() of name and formats score to 2 decimals.',
          tip: 'Python 3.8+ also supports f"{score=}" for instant self-documenting debug logs.',
          tags: ['strings', 'debugging'],
        },
        {
          text: 'user = {"id": 1, "tags": ["admin", "dev"]}',
          title: 'Nested dictionary literal',
          explanation: 'Constructs a JSON-compatible nested structure combining ints, strings, and lists.',
          tip: 'Serialize directly with json.dumps(user, indent=2) for readable logs.',
          tags: ['dicts', 'json'],
        },
        {
          text: 'has_error = any(r.status >= 500 for r in responses)',
          title: 'Short-circuit any check',
          explanation: 'Returns True as soon as the first 5xx response is found without scanning the rest.',
          tip: 'Use all(...) when every element must satisfy the predicate.',
          tags: ['idiomatic', 'performance'],
        },
        {
          text: 'merged = base_config | user_config',
          title: 'Dict union operator',
          explanation: 'Creates a new dictionary where keys in user_config override keys in base_config.',
          tip: 'Introduced in Python 3.9—cleaner than {**base_config, **user_config}.',
          tags: ['dicts', 'modern'],
        },
        {
          text: 'result = subprocess.run(["git", "status"], check=True, text=True, capture_output=True)',
          title: 'Safe subprocess call',
          explanation: 'Runs a command as an argument list (no shell injection), captures stdout, and fails on error.',
          tip: 'Always prefer a list of args over shell=True for untrusted inputs.',
          tags: ['stdlib', 'security'],
        },
      ],
      hard: [
        {
          text: 'ranked = dict(sorted(scores.items(), key=lambda kv: kv[1], reverse=True))',
          title: 'Sort dict by value',
          explanation: 'Orders dictionary entries from highest to lowest value while keeping insertion order.',
          tip: 'Swap lambda kv: kv[1] for operator.itemgetter(1) for slightly faster sorting.',
          tags: ['sorting', 'dicts'],
        },
        {
          text: '@functools.lru_cache(maxsize=128)',
          title: 'Memoize pure function',
          explanation: 'Caches the 128 most recent calls so repeated expensive computations return instantly.',
          tip: 'Arguments must be hashable—use tuples instead of lists as inputs.',
          tags: ['decorators', 'performance'],
        },
        {
          text: 'async def main(): results = await asyncio.gather(*(fetch(u) for u in urls))',
          title: 'Concurrent async gather',
          explanation: 'Dispatches all URL fetches concurrently inside the asyncio event loop.',
          tip: 'Pass return_exceptions=True if one failed URL should not crash the whole batch.',
          tags: ['async', 'concurrency'],
        },
        {
          text: 'matrix = [[row[i] for row in grid] for i in range(len(grid[0]))]',
          title: 'Transpose 2D matrix',
          explanation: 'Swaps rows and columns using nested list comprehensions.',
          tip: 'Compact stdlib alternative: [list(col) for col in zip(*grid)].',
          tags: ['comprehensions', 'algorithms'],
        },
        {
          text: 'values = sorted(set(items), key=lambda x: (-x.score, x.name))[:10]',
          title: 'Multi-key top 10',
          explanation: 'Deduplicates items, sorts by score descending then name ascending, and slices top 10.',
          tip: 'Negating numeric keys inside a tuple is a clean trick for mixed sort directions.',
          tags: ['sorting', 'algorithms'],
        },
        {
          text: '@dataclass(frozen=True, slots=True)',
          title: 'Immutable slim dataclass',
          explanation: 'Creates a hashable, memory-efficient value object that blocks accidental field mutation.',
          tip: 'slots=True cuts per-instance memory and speeds up attribute access.',
          tags: ['dataclasses', 'modern'],
        },
        {
          text: 'def chunks(seq: list[T], size: int) -> Iterator[list[T]]: yield from (seq[i:i+size] for i in range(0, len(seq), size))',
          title: 'Generator batch chunker',
          explanation: 'Streams fixed-size slices lazily for batched database writes or API requests.',
          tip: 'In Python 3.12+, itertools.batched(seq, size) is built right into stdlib.',
          tags: ['generators', 'stdlib'],
        },
        {
          text: 'match event: case {"type": "click", "x": int(x)}: handle(x)',
          title: 'Structural pattern match',
          explanation: 'Matches dictionary shape and extracts typed fields cleanly with Python 3.10+ match.',
          tip: 'Pattern matching excels on AST nodes, JSON events, and discriminated messages.',
          tags: ['modern', 'patterns'],
        },
        {
          text: 'class Stack(Generic[T]): self._items: list[T] = []',
          title: 'Generic typed class',
          explanation: 'Declares a reusable container class parameterized over any element type T.',
          tip: 'In real code, initialize self._items inside __init__ so instances never share one list.',
          tags: ['typing', 'oop'],
        },
        {
          text: 'with contextlib.suppress(FileNotFoundError): path.unlink()',
          title: 'Explicit exception ignore',
          explanation: 'Deletes a file if it exists and cleanly ignores FileNotFoundError without try/pass.',
          tip: 'Communicates intent much clearer than an empty except block.',
          tags: ['stdlib', 'clean-code'],
        },
        {
          text: 'top = heapq.nlargest(5, jobs, key=lambda j: j.latency_ms)',
          title: 'Fast top-K selection',
          explanation: 'Finds the 5 slowest jobs in O(n log k) without paying for a full sort.',
          tip: 'Big speedup when k is small compared to millions of items.',
          tags: ['algorithms', 'performance'],
        },
        {
          text: 'logger.exception("Payment failed for order=%s", order_id)',
          title: 'Lazy log with traceback',
          explanation: 'Captures the active exception stack trace automatically using lazy % formatting.',
          tip: 'Lazy formatting avoids string interpolation cost when the log level is disabled.',
          tags: ['logging', 'production'],
        },
      ],
    },
  },
  prompts: {
    easy: [
      {
        text: 'Explain this function in plain English and give one example input and output.',
        title: 'Understand unfamiliar code',
        explanation: 'Pairs a conceptual summary with a concrete example to verify understanding quickly.',
        tip: 'Ask for the example separately—examples expose edge cases summaries gloss over.',
        tags: ['learning', 'clarity'],
      },
      {
        text: 'Write 5 unit tests covering the happy path and edge cases for this function.',
        title: 'Generate focused tests',
        explanation: 'Specifies both count and coverage targets so tests go beyond trivial assertions.',
        tip: 'Paste your test framework name (Vitest, Jest, pytest) so syntax matches immediately.',
        tags: ['testing', 'quality'],
      },
      {
        text: 'Summarize this error message and list the two most likely root causes.',
        title: 'Triage stack traces',
        explanation: 'Prevents vague guessing by asking for concise root-cause hypotheses first.',
        tip: 'Include the command you ran and your runtime version for much sharper answers.',
        tags: ['debugging', 'clarity'],
      },
      {
        text: 'Convert this JavaScript snippet to strict TypeScript without changing behavior.',
        title: 'Migrate JS to TS',
        explanation: 'Adds type safety while constraining the model not to sneak in unrelated refactors.',
        tip: 'Explicitly forbid "any" if you want full discriminated union or generic types.',
        tags: ['refactor', 'typescript'],
      },
      {
        text: 'Suggest clearer variable and function names that match this domain.',
        title: 'Improve naming clarity',
        explanation: 'Uses AI as a naming sounding board to eliminate cryptic abbreviations.',
        tip: 'Provide two sentences of business context so suggested terms fit your team vocabulary.',
        tags: ['readability', 'review'],
      },
      {
        text: 'Add concise docstrings explaining parameters, return value, and side effects.',
        title: 'Document public API',
        explanation: 'Targets the three details readers care about most instead of commenting obvious lines.',
        tip: 'Ask for "why" comments on tricky invariants rather than line-by-line narration.',
        tags: ['docs', 'clarity'],
      },
      {
        text: 'Break this feature request down into small, shippable engineering tasks.',
        title: 'Decompose a ticket',
        explanation: 'Turns ambiguous product specs into ordered, reviewable implementation steps.',
        tip: 'Ask for acceptance criteria under each subtask to speed up PR reviews.',
        tags: ['planning', 'workflow'],
      },
      {
        text: 'Rewrite this commit message in Conventional Commits format under 72 characters.',
        title: 'Polish commit message',
        explanation: 'Produces crisp, searchable git history following standard team conventions.',
        tip: 'Keep the subject imperative ("fix", not "fixed") and put details in the body.',
        tags: ['git', 'communication'],
      },
      {
        text: 'List three ways to simplify this nested if-else block using early returns.',
        title: 'Flatten control flow',
        explanation: 'Requests multiple options so you can choose the cleanest idiom for your codebase.',
        tip: 'Constraints like "using early returns" push answers toward cleaner architecture.',
        tags: ['refactor', 'clean-code'],
      },
      {
        text: 'Explain the difference between rebase and merge with a simple git commit diagram.',
        title: 'Visual concept learning',
        explanation: 'Asking for ASCII diagrams turns abstract version-control concepts into clear visuals.',
        tip: 'Follow up with "When would I regret choosing each one?" to learn tradeoffs.',
        tags: ['learning', 'git'],
      },
    ],
    medium: [
      {
        text: 'Act as a senior backend engineer. Review this pull request and list the top 3 risks.',
        title: 'Role-framed PR review',
        explanation: 'Assigning expertise plus a strict top-3 cap surfaces real defects over nitpicks.',
        tip: 'Ask for severity labels (blocker, warning, nit) to prioritize fixes fast.',
        tags: ['review', 'role'],
      },
      {
        text: 'Refactor this React component into smaller hooks while keeping behavior identical.',
        title: 'Safe structural refactor',
        explanation: 'Explicitly preserves behavior while guiding the extraction boundary.',
        tip: 'Ask the model to state any assumptions it made about props or memoization.',
        tags: ['react', 'refactor'],
      },
      {
        text: 'Write a Python script that reads a CSV file and prints the average of each numeric column.',
        title: 'Specify concrete I/O',
        explanation: 'Clearly states input format, computation, and output target with zero ambiguity.',
        tip: 'Mention how missing values or malformed rows should be handled (skip vs fail).',
        tags: ['python', 'scripting'],
      },
      {
        text: 'Explain the time and space complexity of this algorithm, then suggest a faster approach.',
        title: 'Big-O analysis prompt',
        explanation: 'Forces baseline analysis before proposing optimizations.',
        tip: 'Share realistic input sizes (e.g., n = 10,000) so recommendations avoid over-engineering.',
        tags: ['algorithms', 'performance'],
      },
      {
        text: 'Design a REST API for a task tracker with endpoints, status codes, and example JSON.',
        title: 'API contract design',
        explanation: 'Requests concrete schema, verbs, and HTTP codes instead of vague prose.',
        tip: 'Follow up with pagination, error envelope, and idempotency requirements.',
        tags: ['architecture', 'api'],
      },
      {
        text: 'Turn this bug report into a minimal reproduction script and a hypothesis for the cause.',
        title: 'Repro-first debugging',
        explanation: 'Shifts focus from random patching to verifying the exact failure condition.',
        tip: 'Include expected vs actual output to narrow the diagnosis immediately.',
        tags: ['debugging', 'testing'],
      },
      {
        text: 'Compare two approaches in a short table covering latency, cost, and maintenance effort.',
        title: 'Structured tradeoff table',
        explanation: 'Tables make engineering tradeoffs scannable and easy to paste into RFC docs.',
        tip: 'Always pick evaluation criteria explicitly before asking for a recommendation.',
        tags: ['architecture', 'communication'],
      },
      {
        text: 'Review this SQL query for missing indexes, N+1 patterns, and potential full table scans.',
        title: 'Targeted DB audit',
        explanation: 'Directs attention toward concrete performance hazards rather than generic advice.',
        tip: 'Include table row counts and the EXPLAIN ANALYZE output for accurate index advice.',
        tags: ['sql', 'performance'],
      },
      {
        text: 'Generate realistic mock JSON data for 5 users including edge cases like empty arrays.',
        title: 'Edge-case seed data',
        explanation: 'Creates realistic fixtures that expose layout overflows and null handling bugs early.',
        tip: 'Request long names, Unicode text, and missing optional fields to stress-test UIs.',
        tags: ['testing', 'data'],
      },
      {
        text: 'Explain why this regex matches slowly on long input and rewrite it without backtracking.',
        title: 'Security & ReDoS review',
        explanation: 'Identifies catastrophic backtracking risks before shipping regex validation.',
        tip: 'Always test regexes against adversarial repeated strings.',
        tags: ['security', 'regex'],
      },
    ],
    hard: [
      {
        text: 'Return ONLY valid JSON with keys "title", "summary", and "risks". No markdown or commentary.',
        title: 'Strict JSON contract',
        explanation: 'Constrains output format tightly so downstream parsers and pipelines succeed reliably.',
        tip: 'Combine with an explicit schema or JSON example for near-100% format adherence.',
        tags: ['structured', 'automation'],
      },
      {
        text: 'Act as a security reviewer. Audit this auth flow for CSRF, XSS, injection, and session risks.',
        title: 'Threat-model checklist',
        explanation: 'Enumerates concrete vulnerability classes so nothing critical is skipped.',
        tip: 'Ask for exact remediation code and severity ranking for each finding.',
        tags: ['security', 'review'],
      },
      {
        text: 'Given this schema, write an optimized Postgres query, required indexes, and two edge cases.',
        title: 'Query + index + edge cases',
        explanation: 'Combines implementation, performance tuning, and failure analysis in one structured ask.',
        tip: 'Specifying "two edge cases" routinely catches timezone, NULL, and duplicate bugs.',
        tags: ['sql', 'production'],
      },
      {
        text: 'Compare REST and GraphQL for a mobile app on slow 3G, then recommend one in under 150 words.',
        title: 'Constrained architecture brief',
        explanation: 'Grounds the tradeoff in a real constraint (3G latency) and enforces brevity.',
        tip: 'Word limits force decisive synthesis instead of hedging on both sides.',
        tags: ['architecture', 'brevity'],
      },
      {
        text: 'Write a zero-downtime migration plan from Express to Fastify with risks and rollback per phase.',
        title: 'Phased rollout & rollback',
        explanation: 'Embeds operational safety into planning by requiring explicit rollback steps per stage.',
        tip: 'Always include traffic-splitting checks and success metrics for each phase.',
        tags: ['migration', 'reliability'],
      },
      {
        text: 'Critique my design proposal as a skeptical staff engineer. List weak assumptions first.',
        title: 'Adversarial design critique',
        explanation: 'Counters polite agreement bias by explicitly asking the model to stress-test assumptions.',
        tip: 'This single prompt uncovers scaling bottlenecks before a single line of code is written.',
        tags: ['architecture', 'review'],
      },
      {
        text: 'Propose a caching strategy covering TTL, invalidation triggers, stampede protection, and fallback.',
        title: 'Complete cache blueprint',
        explanation: 'Forces the answer to address the hard parts of caching beyond simply "add Redis".',
        tip: 'Ask specifically what happens when the cache layer is completely unavailable.',
        tags: ['performance', 'architecture'],
      },
      {
        text: 'Draft a blameless postmortem summarizing timeline, root cause, impact, and preventive actions.',
        title: 'Incident postmortem draft',
        explanation: 'Structures incident notes into a clear, actionable engineering artifact.',
        tip: 'Focus action items on systems and guardrails rather than human error.',
        tags: ['ops', 'communication'],
      },
      {
        text: 'Define measurable SLOs, SLIs, and alert thresholds for a checkout API with 99.9% availability.',
        title: 'Reliability spec prompt',
        explanation: 'Translates an abstract uptime target into concrete metrics and paging criteria.',
        tip: 'Ask for burn-rate alerts to reduce noisy false-positive pages.',
        tags: ['reliability', 'ops'],
      },
      {
        text: 'Review this Dockerfile for image size, layer cache efficiency, non-root user, and secret leaks.',
        title: 'Container hardening audit',
        explanation: 'Targets production Docker hygiene across build speed, footprint, and security.',
        tip: 'Pair with multi-stage builds to strip compilers and devDependencies from runtime images.',
        tags: ['docker', 'security'],
      },
    ],
  },
  symbols: {
    easy: [
      {
        text: '() => {}',
        title: 'Empty arrow function',
        explanation: 'The most frequent symbol combo in JavaScript/TypeScript—trains parens, equals, angle, braces.',
        tip: 'Keep right pinky anchored close to Enter when alternating brackets and braces.',
        tags: ['arrows', 'brackets'],
      },
      {
        text: '[0] [1] [2] [i]',
        title: 'Square index brackets',
        explanation: 'Builds fluid reach for unshifted array indexing keys next to the letter P.',
        tip: 'Avoid shifting your whole right hand off home row when tapping [ and ].',
        tags: ['brackets', 'arrays'],
      },
      {
        text: '<div><span></span></div>',
        title: 'JSX/HTML angle tags',
        explanation: 'Drills Shift+, (<), Shift+. (>), and forward slash (/) in realistic markup order.',
        tip: 'Think of / as sitting right under your right pinky on the bottom row.',
        tags: ['html', 'slashes'],
      },
      {
        text: '$HOME ~/.config /usr/local/bin',
        title: 'Shell path symbols',
        explanation: 'Practices dollar ($), tilde (~), dot (.), and forward slash (/) in Unix paths.',
        tip: 'Tilde (~) is Shift+backtick at the far top-left corner—train returning cleanly.',
        tags: ['shell', 'paths'],
      },
      {
        text: 'a && b || !c',
        title: 'Boolean logic operators',
        explanation: 'Alternates ampersand (&), pipe (|), and exclamation (!) across both hands.',
        tip: 'Press pipe (|) with left Shift + right pinky on the backslash key.',
        tags: ['logic', 'operators'],
      },
      {
        text: 'x !== y ? 1 : 0',
        title: 'Strict inequality ternary',
        explanation: 'Combines !, =, ?, and : — essential punctuation for clean TypeScript conditionals.',
        tip: 'Colon (:) and question mark (?) both use left Shift on standard ANSI keyboards.',
        tags: ['operators', 'conditionals'],
      },
      {
        text: '{ "key": [1, 2, 3] }',
        title: 'JSON punctuation rhythm',
        explanation: 'Mixes curly braces, double quotes, colons, square brackets, and commas smoothly.',
        tip: 'Slow down slightly for quote-colon pairs to build muscle memory without Backspace.',
        tags: ['json', 'punctuation'],
      },
      {
        text: 'foo_bar = "baz-qux"',
        title: 'Underscore vs hyphen',
        explanation: 'Contrasts Shift+hyphen (_) used in Python/SQL with plain hyphen (-) used in CLI/CSS.',
        tip: 'Master both on the same key without glancing down at the number row.',
        tags: ['naming', 'symbols'],
      },
      {
        text: '# comment // note /* block */',
        title: 'Comment delimiters',
        explanation: 'Covers the three most common comment prefixes across Python, Shell, JS, and CSS.',
        tip: 'Asterisk (*) is Shift+8 — tap with your right middle finger.',
        tags: ['syntax', 'comments'],
      },
      {
        text: 'a += 1; b -= 2; c *= 3;',
        title: 'Compound assignments',
        explanation: 'Drills arithmetic symbols paired tightly with equals and trailing semicolons.',
        tip: 'Semicolon (;) lives right under your right pinky on the home row.',
        tags: ['operators', 'math'],
      },
    ],
    medium: [
      {
        text: '#!/usr/bin/env bash',
        title: 'POSIX shebang header',
        explanation: 'Line 1 of portable shell scripts combining hash, bang, and forward slashes.',
        tip: 'Shebang tells the OS kernel which interpreter executes the file.',
        tags: ['shell', 'headers'],
      },
      {
        text: '${name} ${PORT:-3000}',
        title: 'Shell default expansion',
        explanation: 'Interpolates variables and falls back to 3000 when PORT is unset or empty.',
        tip: 'Exercises dollar, curly braces, colon, and hyphen in one high-value pattern.',
        tags: ['shell', 'variables'],
      },
      {
        text: '@media (max-width: 600px) { }',
        title: 'CSS responsive rule',
        explanation: 'Trains at-sign (@), parens, colon, hyphen, and curly braces in natural CSS rhythm.',
        tip: 'At-sign (@) is Shift+2—press with right Shift + left ring finger.',
        tags: ['css', 'brackets'],
      },
      {
        text: 'a |= b; c &= ~d; e ^= f;',
        title: 'Bitwise assignments',
        explanation: 'Intense drill for pipe, ampersand, tilde, caret (^), and semicolons.',
        tip: 'Caret (^) is Shift+6; keep wrist relaxed to avoid over-reaching.',
        tags: ['bitwise', 'operators'],
      },
      {
        text: 'C:\\Users\\dev\\project\\src',
        title: 'Escaped backslash paths',
        explanation: 'Builds accuracy on raw backslash (\\) without triggering Shift by mistake.',
        tip: 'Backslash sits directly above Enter on ANSI keyboards.',
        tags: ['paths', 'slashes'],
      },
      {
        text: 'const re = /^[\\w.-]+@[\\w.-]+\\.\\w+$/;',
        title: 'Email validation regex',
        explanation: 'Practices anchors (^, $), escapes (\\), quantifiers (+), character classes, and @.',
        tip: 'Use relaxed cadence on regex—accuracy beats raw bursts every time.',
        tags: ['regex', 'escaping'],
      },
      {
        text: '<T extends Record<string, unknown>>(x: T) => x',
        title: 'TypeScript generic arrow',
        explanation: 'Nested angle brackets paired with commas, colons, parens, and fat arrows.',
        tip: 'Very common in utility libraries and typed React components.',
        tags: ['typescript', 'generics'],
      },
      {
        text: 'arr?.[0]?.name ?? "fallback"',
        title: 'Chained optional access',
        explanation: 'Drills question marks, dots, brackets, nullish coalescing, and quotes.',
        tip: 'Think of ?. as a single fluid two-key chord.',
        tags: ['typescript', 'operators'],
      },
      {
        text: 'git log --pretty=format:"%h %s"',
        title: 'CLI format placeholders',
        explanation: 'Alternates double-dash flags, equals, quotes, and percent (%) tokens.',
        tip: 'Percent (%) is Shift+5 on the top row.',
        tags: ['cli', 'formatting'],
      },
      {
        text: 'curl -H "Authorization: Bearer $TOK"',
        title: 'HTTP header quoting',
        explanation: 'Combines flag hyphen, quotes, colon, and uppercase env var interpolation.',
        tip: 'Practice holding opposite Shift for clean uppercase acronyms.',
        tags: ['http', 'shell'],
      },
    ],
    hard: [
      {
        text: 'if (a !== b && (c || !d) && (e ?? f)) { g(); }',
        title: 'Compound boolean guard',
        explanation: 'Dense mix of parens, strict inequality, logical operators, nullish, and braces.',
        tip: 'Focus on rhythm across Shift releases so ! never leaks into adjacent keys.',
        tags: ['logic', 'brackets'],
      },
      {
        text: '$(( (a + b) * c % d ))',
        title: 'Bash arithmetic expansion',
        explanation: 'Double nested parentheses with dollar prefix and modulo (%) operator.',
        tip: 'Space inside $(( ... )) keeps shell arithmetic easy to read.',
        tags: ['shell', 'math'],
      },
      {
        text: '^(?=.*\\d)(?=.*[a-z])(?=.*[A-Z]).{8,}$',
        title: 'Password regex lookaheads',
        explanation: 'Three positive lookaheads enforcing digit, lowercase, uppercase, and min length 8.',
        tip: 'Lookaheads assert conditions without consuming characters in the input string.',
        tags: ['regex', 'lookahead'],
      },
      {
        text: "cat *.log | grep -vE '^(#|$)' | sort -u > out.txt",
        title: 'Chained regex shell pipe',
        explanation: 'Mixes wildcards, pipes, single quotes, regex anchors, flags, and redirection.',
        tip: 'grep -vE excludes lines matching the extended regex (comments and blank lines).',
        tags: ['shell', 'regex'],
      },
      {
        text: 'x = a ? b : c ? d : e; y ||= z; w ??= v;',
        title: 'Logical assignment sprint',
        explanation: 'Combines nested ternaries with modern ||= and ??= short-circuit assignments.',
        tip: 'Modern JS uses ??= to initialize defaults only when null or undefined.',
        tags: ['operators', 'modern'],
      },
      {
        text: '[[ -f "$file" && ! -L "$file" ]] || exit 1',
        title: 'Bash strict file test',
        explanation: 'Checks that $file exists as a regular file and is not a symlink, else exits 1.',
        tip: 'Double brackets [[ ... ]] handle spaces and operators more safely than single [ ... ].',
        tags: ['shell', 'scripting'],
      },
      {
        text: 'echo "$USER@$HOSTNAME:$PWD" >> ~/.session.log',
        title: 'Append session stamp',
        explanation: 'Interpolates shell variables into a quoted format string and appends with >>.',
        tip: 'Double >> appends; single > truncates and overwrites the entire file!',
        tags: ['shell', 'redirection'],
      },
      {
        text: 'const fn = <A, B>(f: (a: A) => B) => (xs: A[]): B[] => xs.map(f);',
        title: 'Curried higher-order type',
        explanation: 'Ultimate TypeScript symbol flow with generics, nested arrows, and array types.',
        tip: 'Keep shoulders relaxed—high symbol density rewards smooth, steady speed.',
        tags: ['typescript', 'functional'],
      },
      {
        text: "SELECT data#>>'{user,profile,handle}' FROM accounts;",
        title: 'Postgres JSON path op',
        explanation: 'Exercises hash (#), double angle (>>), single quotes, braces, and commas.',
        tip: '#>> extracts a deeply nested JSONB path directly as plain text.',
        tags: ['sql', 'jsonb'],
      },
      {
        text: '2>&1 | tee -a /tmp/build.log',
        title: 'Merge stderr & tee log',
        explanation: 'Redirects stderr (fd 2) into stdout (fd 1) while saving and displaying output.',
        tip: 'Essential in CI scripts so errors are both visible live and archived to disk.',
        tags: ['shell', 'io'],
      },
    ],
  },
};

export interface ContentBank {
  git: Record<DifficultyLevel, string[]>;
  terminal: Record<DifficultyLevel, string[]>;
  docker: Record<DifficultyLevel, string[]>;
  sql: Record<DifficultyLevel, string[]>;
  code: Record<CodeLanguage, Record<DifficultyLevel, string[]>>;
  prompts: Record<DifficultyLevel, string[]>;
  symbols: Record<DifficultyLevel, string[]>;
}

const HYDRATED_ITEMS: ContentItem[] = [
  ...hydrate('git', 'easy', RAW_CONTENT.git.easy),
  ...hydrate('git', 'medium', RAW_CONTENT.git.medium),
  ...hydrate('git', 'hard', RAW_CONTENT.git.hard),
  ...hydrate('terminal', 'easy', RAW_CONTENT.terminal.easy),
  ...hydrate('terminal', 'medium', RAW_CONTENT.terminal.medium),
  ...hydrate('terminal', 'hard', RAW_CONTENT.terminal.hard),
  ...hydrate('docker', 'easy', RAW_CONTENT.docker.easy),
  ...hydrate('docker', 'medium', RAW_CONTENT.docker.medium),
  ...hydrate('docker', 'hard', RAW_CONTENT.docker.hard),
  ...hydrate('sql', 'easy', RAW_CONTENT.sql.easy),
  ...hydrate('sql', 'medium', RAW_CONTENT.sql.medium),
  ...hydrate('sql', 'hard', RAW_CONTENT.sql.hard),
  ...hydrate('code', 'easy', RAW_CONTENT.code.js.easy, 'js'),
  ...hydrate('code', 'medium', RAW_CONTENT.code.js.medium, 'js'),
  ...hydrate('code', 'hard', RAW_CONTENT.code.js.hard, 'js'),
  ...hydrate('code', 'easy', RAW_CONTENT.code.python.easy, 'python'),
  ...hydrate('code', 'medium', RAW_CONTENT.code.python.medium, 'python'),
  ...hydrate('code', 'hard', RAW_CONTENT.code.python.hard, 'python'),
  ...hydrate('prompts', 'easy', RAW_CONTENT.prompts.easy),
  ...hydrate('prompts', 'medium', RAW_CONTENT.prompts.medium),
  ...hydrate('prompts', 'hard', RAW_CONTENT.prompts.hard),
  ...hydrate('symbols', 'easy', RAW_CONTENT.symbols.easy),
  ...hydrate('symbols', 'medium', RAW_CONTENT.symbols.medium),
  ...hydrate('symbols', 'hard', RAW_CONTENT.symbols.hard),
];

const ITEM_BY_ID = new Map<string, ContentItem>();
const ITEM_BY_TEXT = new Map<string, ContentItem>();

for (const item of HYDRATED_ITEMS) {
  ITEM_BY_ID.set(item.id, item);
  ITEM_BY_TEXT.set(item.text, item);
}

export const content: ContentBank = {
  git: {
    easy: RAW_CONTENT.git.easy.map((e) => e.text),
    medium: RAW_CONTENT.git.medium.map((e) => e.text),
    hard: RAW_CONTENT.git.hard.map((e) => e.text),
  },
  terminal: {
    easy: RAW_CONTENT.terminal.easy.map((e) => e.text),
    medium: RAW_CONTENT.terminal.medium.map((e) => e.text),
    hard: RAW_CONTENT.terminal.hard.map((e) => e.text),
  },
  docker: {
    easy: RAW_CONTENT.docker.easy.map((e) => e.text),
    medium: RAW_CONTENT.docker.medium.map((e) => e.text),
    hard: RAW_CONTENT.docker.hard.map((e) => e.text),
  },
  sql: {
    easy: RAW_CONTENT.sql.easy.map((e) => e.text),
    medium: RAW_CONTENT.sql.medium.map((e) => e.text),
    hard: RAW_CONTENT.sql.hard.map((e) => e.text),
  },
  code: {
    js: {
      easy: RAW_CONTENT.code.js.easy.map((e) => e.text),
      medium: RAW_CONTENT.code.js.medium.map((e) => e.text),
      hard: RAW_CONTENT.code.js.hard.map((e) => e.text),
    },
    python: {
      easy: RAW_CONTENT.code.python.easy.map((e) => e.text),
      medium: RAW_CONTENT.code.python.medium.map((e) => e.text),
      hard: RAW_CONTENT.code.python.hard.map((e) => e.text),
    },
  },
  prompts: {
    easy: RAW_CONTENT.prompts.easy.map((e) => e.text),
    medium: RAW_CONTENT.prompts.medium.map((e) => e.text),
    hard: RAW_CONTENT.prompts.hard.map((e) => e.text),
  },
  symbols: {
    easy: RAW_CONTENT.symbols.easy.map((e) => e.text),
    medium: RAW_CONTENT.symbols.medium.map((e) => e.text),
    hard: RAW_CONTENT.symbols.hard.map((e) => e.text),
  },
};

export function getAllContentItems(): ContentItem[] {
  return HYDRATED_ITEMS;
}

export function getContentItemById(id: string): ContentItem | undefined {
  return ITEM_BY_ID.get(id);
}

export function getContentItemByText(text: string): ContentItem | undefined {
  return ITEM_BY_TEXT.get(text);
}

export function getCategoryItems(
  category: StandardCategorySlug,
  level?: DifficultyLevel,
  language?: CodeLanguage
): ContentItem[] {
  return HYDRATED_ITEMS.filter((item) => {
    if (item.category !== category) return false;
    if (level && item.level !== level) return false;
    if (category === 'code' && language && item.language !== language) return false;
    return true;
  });
}

export function getCategoryLines(
  category: StandardCategorySlug,
  level: DifficultyLevel,
  language: CodeLanguage = 'js'
): string[] {
  if (category === 'code') {
    return [...content.code[language][level]];
  }
  return [...content[category][level]];
}

export function getAllBankLines(): string[] {
  return Array.from(new Set(HYDRATED_ITEMS.map((i) => i.text)));
}

export function getCategoryLineCount(slug: CategorySlug): number {
  if (slug === 'weak-keys') return getAllBankLines().length;
  return HYDRATED_ITEMS.filter((item) => item.category === slug).length;
}

export interface DailyChallenge {
  dateIso: string;
  title: string;
  description: string;
  category: StandardCategorySlug;
  level: DifficultyLevel;
  duration: TestDuration;
  targetWpm: number;
  targetAccuracy: number;
  bonusXp: number;
}

const CHALLENGE_CATEGORIES: StandardCategorySlug[] = [
  'git',
  'terminal',
  'docker',
  'sql',
  'code',
  'prompts',
  'symbols',
];

const CHALLENGE_LEVELS: DifficultyLevel[] = ['easy', 'medium', 'hard'];

export function getDailyChallenge(dateIso: string): DailyChallenge {
  // Deterministic lightweight hash from YYYY-MM-DD so every day offers a fresh mission
  let hash = 0;
  for (let i = 0; i < dateIso.length; i++) {
    hash = (hash * 31 + dateIso.charCodeAt(i)) >>> 0;
  }

  const category = CHALLENGE_CATEGORIES[hash % CHALLENGE_CATEGORIES.length];
  const level = CHALLENGE_LEVELS[(hash >>> 3) % CHALLENGE_LEVELS.length];
  const duration: TestDuration = (hash & 1) === 0 ? 60 : 30;
  const targetAccuracy = level === 'easy' ? 95 : level === 'medium' ? 93 : 90;
  const targetWpm =
    category === 'symbols'
      ? level === 'easy'
        ? 30
        : level === 'medium'
        ? 38
        : 45
      : level === 'easy'
      ? 40
      : level === 'medium'
      ? 50
      : 55;

  const catMeta = CATEGORIES.find((c) => c.slug === category) ?? CATEGORIES[0];
  const levelLabel = getLevelLabel(level);

  return {
    dateIso,
    title: `${catMeta.name} ${levelLabel} Sprint`,
    description: `Complete a ${duration}s ${catMeta.name} (${levelLabel}) session at ${targetWpm}+ WPM and ${targetAccuracy}%+ accuracy.`,
    category,
    level,
    duration,
    targetWpm,
    targetAccuracy,
    bonusXp: 75,
  };
}

export interface QuizQuestion {
  id: string;
  itemId: string;
  prompt: string;
  codeSnippet?: string;
  correctOption: string;
  options: string[];
  explanation: string;
  tip: string;
  category: StandardCategorySlug;
  level: DifficultyLevel;
}

export function buildRecallQuiz(
  sourceItems: ContentItem[],
  maxQuestions = 3,
  seedOffset = 0
): QuizQuestion[] {
  const unique = Array.from(new Map(sourceItems.map((i) => [i.id, i])).values());
  if (unique.length === 0) return [];

  const deterministicShuffle = <T,>(arr: T[], salt: number): T[] => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.abs((salt * 1103515245 + (i + 1) * 12345) >>> 16) % (i + 1);
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  };

  const picked = deterministicShuffle(unique, seedOffset + unique.length * 17).slice(
    0,
    Math.min(maxQuestions, unique.length)
  );

  return picked.map((item, idx) => {
    const sameCategoryPool = HYDRATED_ITEMS.filter(
      (candidate) => candidate.category === item.category && candidate.id !== item.id
    );
    const distractorPool =
      sameCategoryPool.length >= 3
        ? sameCategoryPool
        : HYDRATED_ITEMS.filter((candidate) => candidate.id !== item.id);

    const askMeaning = idx % 2 === 0;
    const distractors = deterministicShuffle(
      distractorPool,
      seedOffset + idx * 97 + item.order * 31
    ).slice(0, 3);

    if (askMeaning) {
      const options = deterministicShuffle(
        [item.explanation, ...distractors.map((d) => d.explanation)],
        seedOffset + idx * 53 + 7
      );
      return {
        id: `q-${item.id}-meaning`,
        itemId: item.id,
        prompt: 'What does this command or pattern do?',
        codeSnippet: item.text,
        correctOption: item.explanation,
        options,
        explanation: item.explanation,
        tip: item.tip,
        category: item.category,
        level: item.level,
      };
    }

    const options = deterministicShuffle(
      [item.text, ...distractors.map((d) => d.text)],
      seedOffset + idx * 71 + 13
    );
    return {
      id: `q-${item.id}-syntax`,
      itemId: item.id,
      prompt: `Which snippet matches: "${item.title}" — ${item.explanation}`,
      correctOption: item.text,
      options,
      explanation: item.explanation,
      tip: item.tip,
      category: item.category,
      level: item.level,
    };
  });
}
