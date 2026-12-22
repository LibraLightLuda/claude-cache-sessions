# Claude Cache Sessions

**Claude Window [5m]**을 누르면 현재 프로젝트에서 5분 캐시가 적용된 공식 Claude Code 그래픽 새 창이 열립니다. 일반 Claude Code 창은 기존 캐시 설정을 사용합니다.

- **5분 캐시** · 왼쪽 아래 버튼 한 번으로 새 대화를 시작합니다.
- **프로젝트 유지** · 부모 VS Code의 작업 폴더, Git 워크트리 및 작업 영역 신뢰 설정을 따릅니다.
- **즉시 업데이트** · 왼쪽 아래 **Claude Update**를 누르면 GitHub 최신 버전을 확인하고 설치합니다. 설치 후 **Claude Reload**를 눌러 적용합니다.

## 이미 설치되어 있나요?

**다운로드 없이 VS Code에서 바로 업데이트할 수 있습니다.**

1. 왼쪽 아래 **Claude Update**를 클릭합니다. 이전 버전에서는 `Ctrl+Shift+P` → **Claude Cache Sessions: Check for Updates**를 실행합니다.
2. 새 버전이 있으면 자동으로 다운로드하고 설치합니다.
3. **Reload Window** 알림 또는 **Claude Reload** 버튼을 눌러 적용합니다.

v0.4.4부터 VS Code를 열 때마다 최신 버전도 자동 확인합니다. 자동 업데이트 설정이 꺼져 있어도 직접 확인할 수 있습니다.

## 처음 설치하는 경우

1. VS Code에 [Anthropic의 Claude Code 확장](https://marketplace.visualstudio.com/items?itemName=anthropic.claude-code)을 설치합니다.
2. **Windows**에서는 [Claude-Cache-Sessions-Setup.exe](https://github.com/LibraLightLuda/claude-cache-sessions/releases/latest/download/Claude-Cache-Sessions-Setup.exe)를 다운로드하고 더블클릭합니다. 설치 완료 메시지가 표시되면 VS Code에서 `Developer: Reload Window`를 실행합니다.
   - macOS·Linux 또는 수동 설치의 경우 [최신 릴리즈](https://github.com/LibraLightLuda/claude-cache-sessions/releases/latest)에서 VSIX를 받고, 명령 팔레트의 `Extensions: Install from VSIX...`로 설치합니다.
3. 작업할 폴더나 Git 워크트리를 VS Code에서 열고 왼쪽 아래 **Claude Window [5m]**를 클릭합니다. 새 VS Code 창에 같은 폴더가 열리고, 공식 **Claude Code: Open in New Window**가 그래픽 대화창을 띄웁니다. 처음이라면 Claude에 로그인하세요.

버튼을 한 번 더 누르면 별도의 5분 대화가 시작됩니다. 터미널이나 시간 선택 메뉴는 열리지 않습니다. 원래 창에서 평소처럼 Claude Code를 열면 기존 캐시 설정이 유지됩니다. 두 창은 같은 파일을 사용하므로 한쪽에서 저장한 변경 사항은 다른 쪽에서도 보입니다.

새 창의 제목에 대상 폴더 이름과 캐시 시간이 표시됩니다. 여러 폴더를 연 경우 현재 편집 중인 파일이 속한 프로젝트를 새 창의 첫 번째 폴더로 두고 Claude Code도 그곳에서 시작합니다. 대화 탭에서는 마지막으로 편집하던 프로젝트를 사용하며, 편집 기록이 없으면 부모 창의 첫 번째 폴더를 사용합니다. 부모 창에 열린 폴더가 없으면 폴더 선택 창이 표시됩니다.

새 창은 원래 프로젝트 폴더를 담은 VS Code 임시 작업 영역으로 열립니다. VS Code가 각 폴더의 신뢰 설정을 그대로 적용합니다. 제한 모드에서는 Claude Code 실행이 차단됩니다. 이전 버전에서 제한 모드로 열린 창은 닫고, 업데이트 후 신뢰한 원래 프로젝트에서 **Claude Window [5m]**을 다시 누르세요.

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

## 명령줄에서 설치

터미널에서 설치하려면 VSIX가 있는 폴더에서 다음을 실행합니다.

```sh
code --install-extension claude-cache-sessions-0.4.4.vsix
```

### CLI 설치 중 `DEP0169` 경고가 표시되는 경우

일부 VS Code 버전에서는 CLI가 VSIX 설치 후 Marketplace 메타데이터를 조회할 때 `DEP0169`를 출력합니다. VS Code 화면의 `Extensions: Install from VSIX...`를 사용하면 해당 CLI 명령을 거치지 않고 설치할 수 있습니다. [VS Code 이슈](https://github.com/microsoft/vscode/issues/326998)

Windows PowerShell에서 CLI 설치를 계속 사용하려면 다음 명령을 실행합니다. 설치 중 `DEP0169`만 제외하고, 완료되면 기존 `NODE_OPTIONS` 값을 복원합니다. 다른 경고와 설치 오류는 계속 표시됩니다. [Node.js 옵션 문서](https://nodejs.org/api/cli.html#--disable-warningcode-or-type)

```powershell
$previousNodeOptions = $env:NODE_OPTIONS
try {
    $env:NODE_OPTIONS = ($previousNodeOptions + ' --disable-warning=DEP0169').Trim()
    code --install-extension .\claude-cache-sessions-0.4.4.vsix
} finally {
    $env:NODE_OPTIONS = $previousNodeOptions
}
```

## 터미널 캐시 세션

Claude Code CLI **v2.1.242 이상**이 필요합니다. `Ctrl+Shift+P`에서 **Claude Code: New Terminal Cache Session**을 선택한 뒤 시간을 고릅니다. 명령 팔레트에서 아래 명령으로 원하는 시간을 바로 선택할 수도 있습니다.

| 명령 | 터미널 | `CLAUDE_CODE_PROMPT_CACHE_TTL` |
| --- | --- | --- |
| `Claude Code: New 1-Hour Cache Session` | `Claude Code [1h]` | `1h` |
| `Claude Code: New 5-Minute Cache Session` | `Claude Code [5m]` | `5m` |

두 명령을 차례로 실행하면 터미널 목록에서 `Claude Code [1h]`와 `Claude Code [5m]` 사이를 오갈 수 있습니다. 같은 명령을 다시 실행해도 별개의 새 대화가 시작됩니다. 세션을 끝낼 때는 Claude Code에서 `/exit`를 입력하거나 해당 터미널의 휴지통 버튼을 누릅니다.

확장은 `vscode.window.createTerminal({ env })`로 각 터미널과 그 자식 프로세스에만 TTL 값을 전달합니다. TTL은 메인 대화의 프롬프트 캐시 수명입니다. 다른 터미널과 사용자 환경 변수, Claude 설정 파일은 그대로 유지됩니다.

## Claude 실행 파일 경로 지정

기본값은 VS Code가 상속한 `PATH`의 `claude`입니다. 명령을 찾지 못하거나 설치본을 직접 선택하려면 Windows PowerShell에서 `Get-Command claude -CommandType Application`을 실행해 `Source` 값을 확인합니다. macOS·Linux에서는 `command -v claude`를 사용합니다.

Command Palette에서 `Preferences: Open User Settings (JSON)`을 실행하고 기존 설정에 다음 항목을 추가합니다. 예시 경로는 실제 설치 경로로 바꿉니다.

```json
{
  "claudeCacheSessions.executablePath": "C:\\Program Files\\Claude Code\\claude.exe"
}
```

Windows에서는 `.exe` 또는 npm의 `.cmd` 실행 파일을 사용할 수 있습니다. 공백이 있는 경로도 JSON 문자열 안에 그대로 입력합니다. 변경한 경로는 새로 시작하는 세션부터 적용됩니다.

## 캐시 확인

- Claude Code v2.1.251 이상에서는 첫 응답 후 `/usage`의 `Prompt cache (main)` 항목에서 메인 대화의 캐시 상태를 확인할 수 있습니다.
- 캐시에 쓰인 TTL은 `claude -p "hello" --output-format json` 응답의 `usage.cache_creation`에서 확인할 수 있습니다. 이 테스트를 별도 셸에서 실행할 때는 먼저 그 셸의 `CLAUDE_CODE_PROMPT_CACHE_TTL`을 원하는 값으로 지정합니다. `ephemeral_1h_input_tokens`와 `ephemeral_5m_input_tokens`가 각 TTL로 쓰인 토큰 수입니다. 테스트는 Claude 요청을 한 번 전송합니다.
- `FORCE_PROMPT_CACHING_5M=1`이 적용된 환경에서는 Claude Code가 5분 TTL을 우선합니다. 클라우드 제공자에 따라 1시간 캐시 지원 범위가 다를 수 있습니다. [Claude Code 공식 프롬프트 캐싱 문서](https://code.claude.com/docs/en/prompt-caching#choose-the-ttl-yourself)

## 제거

VS Code의 **Extensions**에서 `Claude Cache Sessions`의 톱니바퀴를 열고 **Uninstall**을 선택합니다.

## 소스에서 빌드

Node.js 22.12 이상에서 다음을 실행합니다.

```sh
npm ci
npm run lint
npx --yes @vscode/vsce@4.1.1 package --no-dependencies --skip-license
```

Windows에서는 VSIX를 패키징한 뒤 PowerShell에서 `./installer/build.ps1`을 실행하면 VSIX가 내장된 설치 EXE도 빌드할 수 있습니다.
