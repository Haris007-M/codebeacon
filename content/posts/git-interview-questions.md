---
title: "Git interview questions every frontend developer should know"
description: "Merge vs rebase, resetting, stashing and fixing mistakes: the Git answers that show real experience."
date: "2026-10-18"
category: "Git"
readTime: "8 min read"
links:
  - "Pro Git book (free)|https://git-scm.com/book/en/v2"
  - "Git reference|https://git-scm.com/docs"
  - "Merging vs rebasing (Atlassian)|https://www.atlassian.com/git/tutorials/merging-vs-rebasing"
---

Git questions rarely test whether you remember flags. They test whether you understand what a commit is, what a branch is, and what each command changes. A commit is an immutable snapshot with a parent pointer. A branch is just a movable label that points at a commit. Almost every answer below follows from those two facts, so keep them in mind as you read.

## What is the difference between merge and rebase?

`merge` joins two branches with a merge commit and preserves history. `rebase` replays your commits on top of another branch for a linear history. Never rebase commits that others have already pulled.

The key detail is that rebase does not move your commits, it creates new ones. Each replayed commit has the same changes but a different parent, so it gets a new hash. That is why rewriting shared history causes trouble: teammates still hold the old hashes, and Git sees two diverging histories.

```bash
# merge: keeps both lines of history, adds a merge commit
git switch main
git merge feature/login

# rebase: rewrites your feature commits onto the tip of main
git switch feature/login
git rebase main
```

A common rule: rebase your own local or personal branch to stay current with `main`, and merge (or squash merge) when integrating into `main`. Teams choose differently, so be ready to say that the right answer depends on the team's workflow. See [Git branching strategies: GitHub Flow vs trunk-based](/blog/git-branching-strategies-github-flow-trunk-based) for how this fits into a wider workflow.

## What is the difference between reset and revert?

`git reset` moves the branch pointer and rewrites history. `git revert` creates a new commit that undoes a previous one, so it is safe on shared branches.

`reset` has three common modes, and interviewers like to ask about them:

- `--soft` moves the branch pointer only. Your changes stay staged.
- `--mixed` (the default) moves the pointer and unstages changes, but keeps them in your working directory.
- `--hard` moves the pointer and discards changes in both the index and working directory.

```bash
git revert a1b2c3d          # new commit that undoes a1b2c3d
git revert -m 1 <merge-sha> # undo a merge commit; -m 1 keeps the first parent (usually main)
```

Use `revert` for anything already pushed to a shared branch. Use `reset` only on commits that exist just on your machine.

## How do you undo your last commit but keep the changes?

```bash
git reset --soft HEAD~1
```

This moves the branch back one commit and leaves everything staged, so you can fix the message or add a forgotten file and commit again. If you only need to change the message or add a small fix to the last commit, `git commit --amend` is simpler. If you want the changes unstaged instead, use `git reset HEAD~1` (the mixed mode).

## What does git stash do?

It shelves uncommitted changes so you can switch branches, and `git stash pop` brings them back.

By default, stash saves tracked files only. New untracked files are left behind unless you ask for them. Naming your stashes makes them easier to find later.

```bash
git stash push -u -m "wip: login validation"   # -u includes untracked files
git stash list
git stash apply stash@{0}   # restore but keep the stash entry
git stash pop               # restore and delete the entry
```

`pop` removes the stash only if it applies cleanly. If there is a conflict, the entry stays, so your work is not lost.

## How do you resolve a merge conflict?

Open the conflicted files, choose the correct code between the markers, `git add` the files, then continue the merge or rebase.

A conflict happens when two branches change the same lines, or one changes a file the other deleted. Git marks the file with `<<<<<<<`, `=======` and `>>>>>>>`. Remove the markers and keep the right result, which is often a combination of both sides, not just one. Then run your tests before finishing. If you get stuck, you can always back out cleanly.

```bash
git status                  # lists files with conflicts
git add src/Login.tsx
git merge --continue        # or: git rebase --continue
git merge --abort           # give up and return to the pre-merge state
git rebase --abort          # same idea for a rebase
```

During a rebase, remember that "ours" and "theirs" are reversed from what many people expect: "ours" is the branch you are rebasing onto, and "theirs" is your own commit being replayed.

## What is git cherry-pick?

It applies a single commit from another branch onto your current branch.

Cherry-pick copies the change as a new commit with a new hash. It is useful for backporting a bug fix to a release branch. Overuse leads to duplicate commits that confuse later merges, so prefer merging when you need a whole branch.

```bash
git cherry-pick -x a1b2c3d   # -x appends "(cherry picked from commit ...)" to the message
```

## A normal feature workflow

```bash
git switch -c feature/login        # new branch
git add .
git commit -m "Add login form"
git fetch origin
git rebase origin/main             # replay your work on the latest main
git push -u origin feature/login   # then open a pull request
```

## Clean up commits before a pull request

```bash
git rebase -i HEAD~3   # mark commits as squash or reword
```

Interactive rebase opens a list of commits. Change `pick` to `squash` (combine into the previous commit), `fixup` (combine and discard the message), `reword` (edit the message) or `drop` (remove). A faster habit is to record fixes as you go and let Git order them for you:

```bash
git commit --fixup a1b2c3d
git rebase -i --autosquash origin/main
```

If you have already pushed the branch and then rewrite it, use `git push --force-with-lease`, not `--force`. The lease option refuses to overwrite the remote if someone else pushed in the meantime.

## Recover from mistakes

```bash
git restore file.ts          # discard local changes to a file
git reflog                   # find a "lost" commit
git reset --hard <commit>    # return to it (careful: discards changes)
```

`git restore` and `git switch` were added in Git 2.23 to split up the overloaded `git checkout`. Both are safer to read and explain. To unstage a file without losing edits, use `git restore --staged file.ts`.

The reflog records every position `HEAD` has been at in your local repository, including before resets and rebases. If you reset too far, find the earlier entry and move back to it. Entries expire after a configurable period (90 days by default for reachable entries), so recovery is not permanent but is usually generous.

## How do you find which commit introduced a bug?

Use `git bisect`. It performs a binary search through history: you mark one commit as bad and one as good, and Git checks out the midpoint for you to test. A range of 1,000 commits takes about ten steps.

```bash
git bisect start
git bisect bad                 # current commit is broken
git bisect good v2.3.0         # this tag worked
# test, then answer "git bisect good" or "git bisect bad" until Git names the culprit
git bisect reset               # return to where you started
```

If you can write a script that exits 0 for good and non-zero for bad, `git bisect run ./test.sh` automates the whole search. For smaller questions, `git blame file.ts` shows who last changed each line, and `git log -S "functionName"` finds commits that added or removed that string.

## Common mistakes

- Rebasing a branch that teammates have already pulled, then force-pushing over their work.
- Using `git push --force` where `--force-with-lease` would protect against overwriting someone else's commits.
- Running `git reset --hard` without checking `git status` first. Uncommitted changes discarded this way are not in the reflog.
- Committing secrets, `.env` files or `node_modules`. Add them to `.gitignore` before the first commit; removing them later does not remove them from history.
- Using `git add .` blindly and committing unrelated files. Review with `git diff --staged` first.
- Vague commit messages such as "fix" or "updates". A good message says what changed and why.
- Resolving conflicts by keeping one side without reading the other, which silently drops a teammate's change.
- Memorising commands without being able to explain what moves: the branch pointer, the index or the working directory.

## Quick revision checklist

- A commit is a snapshot; a branch is a label pointing at one.
- Merge preserves history; rebase rewrites it. Never rebase shared commits.
- Reset moves the pointer (`--soft`, `--mixed`, `--hard`); revert adds an undo commit.
- `git stash push -u` saves untracked files too.
- `--abort` backs out of a merge or rebase safely.
- `--force-with-lease` is safer than `--force`.
- `reflog` finds lost commits; `bisect` finds the commit that broke something.
- Squash and reword with `git rebase -i` before opening a pull request.

For more preparation, see the [frontend developer interview roadmap](/blog/frontend-developer-interview-roadmap) for where Git fits in a study plan, and [behavioral interview questions for frontend developers](/blog/behavioral-interview-questions-for-frontend-developers) for how to describe a teamwork or conflict story without rambling.

**Interview tip:** explain `reflog`. It shows you know that Git rarely loses committed work.
