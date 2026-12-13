### Before you undo a change

- Check `git status` and `git diff --staged`. A commit only records the files you staged, unless you explicitly include other changes.
- To keep shared history intact, use **revert** rather than moving the branch back with **reset**.
- A hard reset can discard uncommitted work. **Reflog** helps find previous branch tips, not unsaved edits.
