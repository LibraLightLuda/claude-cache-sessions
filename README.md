# Claude Cache Sessions

**Claude Window [5m]**을 누르면 현재 프로젝트에서 5분 캐시가 적용된 공식 Claude Code 그래픽 새 창이 열립니다. 일반 Claude Code 창은 기존 캐시 설정을 사용합니다.

**GitHub:** [https://github.com/LibraLightLuda/claude-cache-sessions](https://github.com/LibraLightLuda/claude-cache-sessions)

[최신 릴리즈 및 VSIX 다운로드](https://github.com/LibraLightLuda/claude-cache-sessions/releases/latest) · [오류 신고 및 기능 제안](https://github.com/LibraLightLuda/claude-cache-sessions/issues)

- **5분 캐시** · 왼쪽 아래 버튼 한 번으로 새 대화를 시작합니다.
- **프로젝트 유지** · 부모 VS Code의 작업 폴더, Git 워크트리 및 작업 영역 신뢰 설정을 따릅니다.
- **즉시 업데이트** · 왼쪽 아래 **Claude Update**를 누르면 GitHub 최신 버전을 확인하고 설치합니다. 설치 후 **Claude Reload**를 눌러 적용합니다.
- **CLI 지원** · 명령 팔레트에서 5분 또는 1시간 캐시가 지정된 Claude Code 터미널도 바로 열 수 있습니다.

## 어떤 실행 방법을 선택하면 되나요?

| 원하는 작업 | 실행 방법 | 캐시 |
| --- | --- | --- |
| 평소처럼 Claude Code 사용 | 공식 Claude Code 아이콘 또는 `Claude Cache Sessions: Open Claude Code Window` | 현재 기본값 |
| 5분 캐시 그래픽 새 창 | 왼쪽 하단 **Claude Window [5m]** | 5분 |
| 1시간 또는 5분 그래픽 새 창 | `Claude Code: Open Graphical Cache Session` | 선택한 값 |
| 5분 캐시 CLI 터미널 | `Claude Code: New 5-Minute Cache Session` | 5분 |
| 1시간 캐시 CLI 터미널 | `Claude Code: New 1-Hour Cache Session` | 1시간 |
| 최신 버전 설치 | 왼쪽 하단 **Claude Update** | 해당 없음 |

명령 팔레트는 Windows·Linux에서 `Ctrl+Shift+P`, macOS에서 `Cmd+Shift+P`로 엽니다. 표에 있는 영문 명령 이름을 그대로 검색하면 됩니다.

## 이미 설치되어 있나요?

**다운로드 없이 VS Code에서 바로 업데이트할 수 있습니다.**

1. 왼쪽 아래 **Claude Update**를 클릭합니다. 이전 버전에서는 `Ctrl+Shift+P` → **Claude Cache Sessions: Check for Updates**를 실행합니다.
2. 새 버전이 있으면 자동으로 다운로드하고 설치합니다.
3. **Reload Window** 알림 또는 **Claude Reload** 버튼을 눌러 적용합니다.

v0.4.4부터 VS Code를 열 때마다 최신 버전도 자동 확인합니다. 자동 업데이트 설정이 꺼져 있어도 직접 확인할 수 있습니다.

## 처음 설치하는 경우 (VSIX)

### 준비 사항

- 데스크톱 VS Code 1.85 이상. Windows·macOS·Linux에서 사용할 수 있습니다.
- 그래픽 대화창은 [공식 Anthropic Claude Code 확장](https://marketplace.visualstudio.com/items?itemName=anthropic.claude-code)이 필요합니다.
- CLI 터미널은 별도로 설치한 Claude Code CLI가 필요합니다. 설치 및 로그인 방법은 [Claude Code 공식 시작 안내](https://code.claude.com/docs/en/quickstart)를 참고하세요.
- 캐시 시간을 직접 지정하려면 실행되는 Claude Code 버전이 **v2.1.242 이상**이어야 합니다.

### VS Code 화면에서 설치

1. VS Code에 [Anthropic의 Claude Code 확장](https://marketplace.visualstudio.com/items?itemName=anthropic.claude-code)을 설치합니다.
2. [최신 릴리즈](https://github.com/LibraLightLuda/claude-cache-sessions/releases/latest)의 Assets에서 `claude-cache-sessions-<버전>.vsix` 파일을 다운로드합니다.
3. VS Code 명령 팔레트에서 **Extensions: Install from VSIX...**를 실행하고 다운로드한 VSIX를 선택합니다.
4. 설치가 완료되면 **Developer: Reload Window**를 실행합니다.
5. 왼쪽 아래에 **Claude Window [5m]**과 **Claude Update**가 표시되는지 확인합니다.

### 터미널에서 설치

다운로드한 VSIX가 있는 폴더로 이동하여 설치합니다. 다음은 v0.4.7 파일을 다운로드한 경우입니다.

```powershell
# Windows PowerShell
Set-Location "$env:USERPROFILE\Downloads"
code --install-extension .\claude-cache-sessions-0.4.7.vsix
```

```sh
# macOS / Linux
cd ~/Downloads
code --install-extension ./claude-cache-sessions-0.4.7.vsix
```

다운로드 위치와 파일 이름이 다르면 실제 경로를 사용합니다. VS Code의 `code` 명령이 인식되지 않는다면 [VS Code CLI 사용 안내](https://code.visualstudio.com/docs/configure/command-line)를 참고하세요.

`code --list-extensions --show-versions`를 실행하면 설치된 목록에서 `goodtool.claude-cache-sessions@0.4.7`을 확인할 수 있습니다.

## 원클릭으로 5분 캐시 그래픽 새 창 사용하기

1. VS Code에서 **File → Open Folder...**로 작업하려는 프로젝트 또는 Git 워크트리를 엽니다.
2. 신뢰할 수 있는 프로젝트에서 작업 영역 신뢰 상태를 확인합니다.
3. 왼쪽 아래 상태 표시줄의 **Claude Window [5m]**을 클릭합니다.
4. 새 VS Code 창의 중앙 편집 영역에 공식 Claude Code 그래픽 대화창이 자동으로 열립니다. 최초 실행이면 Claude 계정으로 로그인합니다.
5. 새 대화창에서 바로 원하는 작업을 요청합니다. 창 제목에는 프로젝트 이름과 `[5m]`이 표시됩니다. 새 창을 다시 로드할 때는 기존 Claude 탭을 복원하거나, 탭이 없으면 자동으로 대화창을 엽니다.
6. 다른 5분 대화가 필요하면 부모 창에서 버튼을 다시 누릅니다. 기존과 독립된 대화가 시작됩니다. 사용을 완료하면 새 창을 닫습니다.

버튼을 한 번 더 누르면 별도의 5분 대화가 시작됩니다. 터미널이나 시간 선택 메뉴는 열리지 않습니다. 원래 창에서 평소처럼 Claude Code를 열면 기존 캐시 설정이 유지됩니다. 두 창은 같은 파일을 사용하므로 한쪽에서 저장한 변경 사항은 다른 쪽에서도 보입니다.

새 창의 제목에 대상 폴더 이름과 캐시 시간이 표시됩니다. 여러 폴더를 연 경우 현재 편집 중인 파일이 속한 프로젝트를 새 창의 첫 번째 폴더로 두고 Claude Code도 그곳에서 시작합니다. 대화 탭에서는 마지막으로 편집하던 프로젝트를 사용하며, 편집 기록이 없으면 부모 창의 첫 번째 폴더를 사용합니다. 부모 창에 열린 폴더가 없으면 폴더 선택 창이 표시됩니다.

새 창은 원래 프로젝트 폴더를 담은 VS Code 임시 작업 영역으로 열립니다. VS Code가 각 폴더의 신뢰 설정을 그대로 적용합니다. 제한 모드에서는 Claude Code 실행이 차단됩니다. 이전 버전에서 제한 모드로 열린 창은 닫고, 업데이트 후 신뢰한 원래 프로젝트에서 **Claude Window [5m]**을 다시 누르세요.

## CLI 터미널에서 사용하기

먼저 터미널에서 `claude --version`을 실행하여 CLI 설치 및 버전을 확인합니다. 명령이 인식되지 않으면 [공식 CLI 설치 안내](https://code.claude.com/docs/en/quickstart)를 참고하세요.

### 확장의 명령 팔레트 사용

1. VS Code에서 작업하려는 프로젝트 폴더 또는 워크트리를 열어 둡니다.
2. 명령 팔레트에서 **Claude Code: New Terminal Cache Session**을 실행합니다.
3. **5 minutes** 또는 **1 hour**를 선택합니다.
4. VS Code 터미널에 Claude Code CLI가 자동으로 실행됩니다. 로그인 안내가 표시되면 로그인한 뒤 대화를 시작합니다.

| 바로 실행하는 명령 | 터미널 | 메인 대화 TTL |
| --- | --- | --- |
| `Claude Code: New 5-Minute Cache Session` | `Claude Code [5m]` | `5m` |
| `Claude Code: New 1-Hour Cache Session` | `Claude Code [1h]` | `1h` |

두 터미널을 동시에 열거나 같은 명령을 다시 실행할 수 있습니다. 환경 변수는 해당 터미널의 프로세스에 적용됩니다. 여러 폴더가 있는 작업 영역에서는 터미널의 실제 현재 경로를 확인하세요. 세션을 마치려면 Claude Code에서 `/exit`를 입력하거나 터미널을 종료합니다.

### Windows PowerShell에서 직접 실행

프로젝트 경로로 이동한 뒤 원하는 캐시 값을 지정합니다. 아래 예시는 Claude 종료 시 기존 환경 변수 값을 복원하므로 동일한 셸에서 이후 일반 Claude Code를 사용할 수 있습니다.

```powershell
Set-Location "D:\Projects\my-project"
$previousCacheTtl = $env:CLAUDE_CODE_PROMPT_CACHE_TTL
try {
    $env:CLAUDE_CODE_PROMPT_CACHE_TTL = "5m"
    claude
} finally {
    $env:CLAUDE_CODE_PROMPT_CACHE_TTL = $previousCacheTtl
}
```

1시간 캐시를 사용하려면 위 예시의 `"5m"`을 `"1h"`로 바꾸어 별도의 터미널에서 실행합니다.

### macOS·Linux 셸에서 직접 실행

```sh
cd ~/projects/my-project
# 5분 캐시 세션
CLAUDE_CODE_PROMPT_CACHE_TTL=5m claude

# 또는 1시간 캐시 세션
CLAUDE_CODE_PROMPT_CACHE_TTL=1h claude
```

위 명령은 각 Claude CLI 실행에 TTL을 전달합니다. VS Code 터미널과 일반 시스템 터미널에서 사용할 수 있습니다.

### Claude 실행 파일 경로 지정

기본 프로그램 이름은 `claude`입니다. VS Code 설정(`Ctrl+,`, macOS `Cmd+,`)에서 `claudeCacheSessions.executablePath`를 검색하면 CLI 경로를 직접 지정할 수 있습니다.

- Windows PowerShell에서 `Get-Command claude -CommandType Application`을 실행하면 실행 파일의 경로를 확인할 수 있습니다.
- macOS·Linux에서는 `command -v claude`로 경로를 확인합니다.
- **Preferences: Open User Settings (JSON)**에서 지정하는 예시입니다.

```json
{
  "claudeCacheSessions.executablePath": "C:\\Program Files\\Claude Code\\claude.exe"
}
```

예시 경로를 실제 설치 경로로 바꾸세요. 공백이 포함된 경로와 Windows의 `.cmd` 실행 파일도 지원합니다. 변경된 설정은 다음 CLI 세션부터 적용됩니다.

## 그래픽 창에서 TTL 선택

일반적인 기본 설정에서는 프로필을 만들 필요가 없습니다. 버튼은 전용 작업 영역을 새로 만들고 새 창의 확장 호스트에만 `CLAUDE_CODE_PROMPT_CACHE_TTL=5m`을 지정합니다. 이 호스트의 다른 확장에서 실행한 자식 프로세스도 값을 상속할 수 있습니다. 기존 창, 시스템 환경 변수, Claude 설정 파일은 변경하지 않습니다.

**Claude 5m** 프로필이 있으면 버튼은 그 프로필을 사용합니다. 현재 프로필의 `claudeCode.environmentVariables`에 다른 TTL을 직접 지정한 경우에는 **Claude 5m** 프로필이 필요합니다. 잘못된 TTL로 실행될 때는 대화를 열지 않고 설정 안내를 표시합니다.

**선택 사항** · 1시간을 직접 지정하려면 **Claude 1h**, 5분 전용 프로필이 필요하면 **Claude 5m**을 만듭니다. VS Code의 **Profiles**에서 현재 프로필을 복사하고, 새 프로필에 **Anthropic Claude Code**와 **Claude Cache Sessions**를 모두 활성화합니다.

새 프로필에서 **Preferences: Open User Settings (JSON)**을 열고 다음 항목을 추가합니다. **Claude 5m** 프로필에서는 값을 `5m`으로 지정합니다. 이미 `claudeCode.environmentVariables` 배열이 있다면 기존 항목을 유지하고 TTL 항목만 추가하거나 수정합니다.

```json
{
  "claudeCode.environmentVariables": [
    { "name": "CLAUDE_CODE_PROMPT_CACHE_TTL", "value": "1h" }
  ]
}
```

설정이 끝나면 명령 팔레트에서 **Claude Code: Open Graphical Cache Session**을 실행하고 **1 hour** 또는 **5 minutes**를 고릅니다. 선택한 프로필로 같은 프로젝트 폴더를 열고, 공식 Claude Code 대화창을 자동으로 띄웁니다. 두 종류를 동시에 실행할 수 있습니다.

이 기능은 로컬 데스크톱 VS Code에서 실행합니다. Claude Code v2.1.242 이상이 필요하며, 그래픽 대화창의 메인 대화에 TTL이 적용됩니다. `FORCE_PROMPT_CACHING_5M=1`이 설정된 환경에서는 5분 TTL이 우선합니다.

## 자동 업데이트

v0.1.0을 사용 중이면 최신 VSIX를 위 방법으로 한 번 설치하세요. 이후 로컬 데스크톱 VS Code를 열면 확장이 GitHub의 정식 릴리즈를 확인하고 새 버전을 자동으로 설치합니다. VS Code를 계속 열어 둔 경우에도 하루에 한 번 확인합니다. 설치 후 **Claude Reload** 또는 **Reload Window** 알림을 눌러 새 버전을 적용할 수 있습니다.

- **바로 확인** · 상태 표시줄의 **Claude Update** 또는 명령 팔레트의 `Claude Cache Sessions: Check for Updates`를 실행합니다.
- **자동 업데이트 끄기** · VS Code 사용자 설정에서 `claudeCacheSessions.autoUpdate`를 끕니다. VS Code 전체의 `extensions.autoUpdate` 또는 `extensions.autoCheckUpdates`를 꺼도 자동 확인이 멈춥니다.
- **원격 창에서 업데이트** · Remote SSH, WSL, Dev Containers에서는 VSIX를 직접 설치해 업데이트합니다.

배포 파일은 GitHub가 게시한 SHA-256과 일치하는 경우에만 설치됩니다.

### 업데이트가 필요한데 버튼이 보이지 않는 경우

확장 목록에서 **Claude Cache Sessions**가 현재 프로필에 설치되고 활성화되어 있는지 확인합니다. 명령 팔레트의 **Claude Cache Sessions: Check for Updates**도 이용할 수 있습니다. 오래된 버전이거나 자동 설치가 실패하면 최신 VSIX를 위 설치 방법으로 직접 설치합니다. CLI 설치 명령은 기존 버전의 업데이트에도 사용할 수 있습니다.

### CLI 설치 중 `DEP0169` 경고가 표시되는 경우

일부 VS Code 버전에서는 CLI가 VSIX 설치 후 Marketplace 메타데이터를 조회할 때 `DEP0169`를 출력합니다. VS Code 화면의 `Extensions: Install from VSIX...`를 사용하면 해당 CLI 명령을 거치지 않고 설치할 수 있습니다. [VS Code 이슈](https://github.com/microsoft/vscode/issues/326998)

Windows PowerShell에서 CLI 설치를 계속 사용하려면 다음 명령을 실행합니다. 설치 중 `DEP0169`만 제외하고, 완료되면 기존 `NODE_OPTIONS` 값을 복원합니다. 다른 경고와 설치 오류는 계속 표시됩니다. [Node.js 옵션 문서](https://nodejs.org/api/cli.html#--disable-warningcode-or-type)

```powershell
$previousNodeOptions = $env:NODE_OPTIONS
try {
    $env:NODE_OPTIONS = ($previousNodeOptions + ' --disable-warning=DEP0169').Trim()
    code --install-extension .\claude-cache-sessions-0.4.7.vsix
} finally {
    $env:NODE_OPTIONS = $previousNodeOptions
}
```

## 캐시 확인 및 동작 원리

프롬프트 캐시는 Claude가 이전 요청의 입력 내용을 재사용하는 기능입니다. TTL은 캐시 수명을 뜻합니다. 구독 기본 제공 사용량 내 메인 대화는 기본적으로 1시간을 요청하며, 초과 사용량·API 키·클라우드 제공자 사용은 기본적으로 5분입니다. 확장 프로그램은 새 그래픽 창 또는 새 터미널에 메인 대화 TTL을 명시적으로 전달합니다. 같은 프로젝트에서 병행하는 대화는 대화 세션별 설정을 갖지만, 제공자의 캐시 조건에 따라 동일한 입력 일부를 재사용할 수 있습니다.

- 그래픽 대화창은 새 요청의 첫 응답 후 프롬프트 입력 영역에서 캐시 타이머를 확인할 수 있습니다. New Look 설정이 켜져 있다면 모델 이름에 마우스를 올려 남은 시간을 확인합니다.
- Claude Code v2.1.251 이상에서는 첫 응답 후 `/usage`의 `Prompt cache (main)` 항목에서 메인 대화의 캐시 상태를 확인할 수 있습니다.
- 캐시에 쓰인 TTL은 `claude -p "hello" --output-format json` 응답의 `usage.cache_creation`에서 확인할 수 있습니다. 이 테스트를 별도 셸에서 실행할 때는 먼저 그 셸의 `CLAUDE_CODE_PROMPT_CACHE_TTL`을 원하는 값으로 지정합니다. `ephemeral_1h_input_tokens`와 `ephemeral_5m_input_tokens`가 각 TTL로 쓰인 토큰 수입니다. 테스트는 Claude 요청을 한 번 전송합니다.
- `FORCE_PROMPT_CACHING_5M=1`이 적용된 환경에서는 Claude Code가 5분 TTL을 우선합니다. 클라우드 제공자에 따라 1시간 캐시 지원 범위가 다를 수 있습니다. [Claude Code 공식 프롬프트 캐싱 문서](https://code.claude.com/docs/en/prompt-caching#choose-the-ttl-yourself)

## 문제 해결

| 상황 | 확인할 내용 |
| --- | --- |
| 상태 표시줄 버튼이 보이지 않음 | 현재 프로필에서 두 확장이 활성화되어 있는지 확인하고 **Developer: Reload Window**를 실행합니다. 상태 표시줄 우클릭 메뉴에서 숨겨진 항목도 확인합니다. |
| 5분 창이 제한 모드로 열림 | 원래 프로젝트의 작업 영역 신뢰 상태를 확인하고 최신 확장 버전에서 새 창을 다시 엽니다. |
| CLI에서 `claude`를 찾을 수 없음 | CLI를 설치한 뒤 VS Code를 다시 시작하거나 `claudeCacheSessions.executablePath`를 설정합니다. |
| 캐시 값이 예상과 다름 | Claude Code 버전, 전용 프로필의 환경 변수, `FORCE_PROMPT_CACHING_5M` 및 공식 문서의 캐시 적용 조건을 확인합니다. |
| 업데이트 후 버튼이 그대로임 | **Claude Reload** 또는 **Developer: Reload Window**를 실행하고 설치 버전을 확인합니다. |
| 원격 VS Code에서 그래픽 새 창이 열리지 않음 | 그래픽 캐시 새 창 기능은 로컬 데스크톱 VS Code에서 사용합니다. |

추가 질문이나 재현 가능한 오류는 [GitHub Issues](https://github.com/LibraLightLuda/claude-cache-sessions/issues)에 남겨 주세요.

## 제거

VS Code의 **Extensions**에서 `Claude Cache Sessions`의 톱니바퀴를 열고 **Uninstall**을 선택합니다.

## 소스에서 빌드

Node.js 22.12 이상에서 다음을 실행합니다.

```sh
npm ci
npm run lint
npx --yes @vscode/vsce@4.1.1 package --no-dependencies --skip-license
```
