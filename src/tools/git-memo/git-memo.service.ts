interface Recipe {
  section: string
  title: string
  command: string
  warning?: string
}

export const recipes: Recipe[] = [
  { section: 'Configuration', title: 'Set the global author identity', command: 'git config --global user.name "[name]"\ngit config --global user.email "[email]"' },
  { section: 'Get started', title: 'Create a repository', command: 'git init' },
  { section: 'Get started', title: 'Clone an existing repository', command: 'git clone [url]' },
  { section: 'Inspect changes', title: 'Check the branch and file status', command: 'git status --short --branch' },
  { section: 'Inspect changes', title: 'Review unstaged changes', command: 'git diff' },
  { section: 'Inspect changes', title: 'Review staged changes', command: 'git diff --staged' },
  { section: 'Inspect changes', title: 'View recent commit history across branches', command: 'git log --graph --oneline --decorate --all -20' },
  { section: 'Commit', title: 'Stage a file', command: 'git add -- "[file]"' },
  { section: 'Commit', title: 'Record staged changes', command: 'git commit -m "[commit message]"' },
  { section: 'Commit', title: 'Commit all tracked changes', command: 'git commit -am "[commit message]"' },
  { section: 'Commit', title: 'Add staged changes to the last commit', command: 'git commit --amend --no-edit', warning: 'Rewrites the last commit. Check whether it has already been shared.' },
  { section: 'Branches', title: 'List local and remote branches', command: 'git branch --all' },
  { section: 'Branches', title: 'Create and switch to a new branch', command: 'git switch -c [branch-name]' },
  { section: 'Branches', title: 'Switch back to the previous branch', command: 'git switch -' },
  { section: 'Branches', title: 'Rename the local master branch to main', command: 'git branch -m master main' },
  { section: 'Stash', title: 'Set aside tracked and untracked changes', command: 'git stash push -u -m "[description]"' },
  { section: 'Stash', title: 'List saved work', command: 'git stash list' },
  { section: 'Stash', title: 'Restore the latest stash without removing it', command: 'git stash apply' },
  { section: 'Undo', title: 'Unstage a file and keep changes', command: 'git restore --staged -- "[file]"' },
  { section: 'Undo', title: 'Reverse a shared commit with a new commit', command: 'git revert [commit-id]' },
  { section: 'Undo', title: 'Change the last commit message', command: 'git commit --amend', warning: 'Rewrites the last commit. Check whether it has already been shared.' },
  { section: 'Undo', title: 'Undo the most recent commit and keep changes', command: 'git reset HEAD~1', warning: 'Moves the branch back and unstages changes. Use revert for shared commits.' },
  { section: 'Undo', title: 'Undo the last N commits and keep changes', command: 'git reset HEAD~N', warning: 'Replace N with the number of commits. Moves the branch back and unstages changes.' },
  { section: 'Undo', title: 'Find a previous branch tip', command: 'git reflog -20' },
  { section: 'Discard changes', title: 'Undo the most recent commit and discard changes', command: 'git reset HEAD~1 --hard', warning: 'Discards tracked edits and moves the branch back. Back up work before using this.' },
  { section: 'Discard changes', title: 'Reset the current branch to remote state', command: 'git fetch origin\ngit reset --hard origin/[branch-name]', warning: 'Discards tracked edits and replaces local branch history. Check the branch and back up work first.' },
];

export function searchRecipes(query: string) {
  const terms = query.toLowerCase().trim().split(/\s+/);
  return recipes.filter(({ section, title, command }) => {
    const text = [section, title, command].join(' ').toLowerCase();
    return terms.every(term => text.includes(term));
  });
}
