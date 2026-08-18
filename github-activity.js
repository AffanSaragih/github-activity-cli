#!/usr/bin/env node

const username = process.argv[2];

if (!username) {
  console.error("Error: Please provide a GitHub username.");
  console.log("Usage: github-activity <username>");
  process.exit(1);
}

async function fetchGitHubActivity(user) {
  const url = `https://api.github.com/users/${user}/events`;

  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "node-js-app",
      },
    });

    if (response.status === 404) {
      console.error(`Error: User '${user}' not found.`);
      process.exit(1);
    }

    if (!response.ok) {
      console.error(`Error: Failed to fetch data (Status ${response.status})`);
      process.exit(1);
    }

    const events = await response.json();

    if (events.length === 0) {
      console.log(`No recent activity found for user '${user}'.`);
      return;
    }

    console.log(`Output:`);
    events.slice(0, 10).forEach((event) => {
      const repoName = event.repo.name;

      switch (event.type) {
        case "PushEvent":
          const commitCount = event.payload.commits ? event.payload.commits.length : 0;
          console.log(`- Pushed ${commitCount} commit(s) to ${repoName}`);
          break;
        case "IssuesEvent":
          console.log(`- ${capitalize(event.payload.action)} an issue in ${repoName}`);
          break;
        case "WatchEvent":
          console.log(`- Starred ${repoName}`);
          break;
        case "CreateEvent":
          console.log(`- Created ${event.payload.ref_type} in ${repoName}`);
          break;
        case "ForkEvent":
          console.log(`- Forked ${repoName}`);
          break;
        default:
          console.log(`- ${event.type.replace("Event", "")} on ${repoName}`);
          break;
      }
    });
  } catch (error) {
    console.error("Error: Connection failed or network issue.");
    process.exit(1);
  }
}

function capitalize(string) {
  if (!string) return "";
  return string.charAt(0).toUpperCase() + string.slice(1);
}

fetchGitHubActivity(username);