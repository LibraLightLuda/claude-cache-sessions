# Claude Cache Sessions

VS Code 터미널에서 Claude Code를 실행하면서 프롬프트 캐시 시간을 1시간 또는 5분으로 선택할 수 있습니다.

## 빠른 시작

1. [최신 VSIX](https://github.com/LibraLightLuda/claude-cache-sessions/releases/latest)를 다운로드합니다. 데스크톱 VS Code에서 `Ctrl+Shift+P`를 누르고 `Install from VSIX`를 검색한 뒤 받은 파일을 선택합니다. macOS에서는 `Cmd+Shift+P`를 사용합니다.
2. 작업할 폴더를 열고 VS Code 왼쪽 아래 상태 표시줄의 **Claude Cache**를 클릭합니다.
3. **1 hour** 또는 **5 minutes**를 고르면 새 터미널에서 Claude Code가 바로 시작됩니다.

VS Code 1.85 이상과 Claude Code CLI **v2.1.242 이상**이 필요합니다. Claude Code를 처음 사용한다면 VS Code 터미널에서 `claude`를 한 번 실행해 로그인하세요. 설치된 CLI 버전은 `claude --version`으로 확인할 수 있습니다.

## 자동 업데이트

v0.1.0을 사용 중이면 최신 VSIX를 위 방법으로 한 번 설치하세요. 이후 로컬 데스크톱 VS Code를 열면 확장이 GitHub의 정식 릴리즈를 확인하고 새 버전을 자동으로 설치합니다. VS Code를 계속 열어 둔 경우에도 하루에 한 번 확인합니다. **Reload Window** 알림을 눌러 새 버전을 적용할 수 있습니다.

- **바로 확인** · Command Palette에서 `Claude Cache Sessions: Check for Updates`를 실행합니다.
- **자동 업데이트 끄기** · VS Code 사용자 설정에서 `claudeCacheSessions.autoUpdate`를 끕니다. VS Code 전체의 `extensions.autoUpdate` 또는 `extensions.autoCheckUpdates`를 꺼도 자동 확인이 멈춥니다.
- **원격 창에서 업데이트** · Remote SSH, WSL, Dev Containers에서는 VSIX를 직접 설치해 업데이트합니다.

배포 파일은 GitHub가 게시한 SHA-256과 일치하는 경우에만 설치됩니다.

## 명령줄에서 설치

터미널에서 설치하려면 VSIX가 있는 폴더에서 다음을 실행합니다.

```sh
code --install-extension claude-cache-sessions-0.2.1.vsix
```

### CLI 설치 중 `DEP0169` 경고가 표시되는 경우

일부 VS Code 버전에서는 CLI가 VSIX 설치 후 Marketplace 메타데이터를 조회할 때 `DEP0169`를 출력합니다. VS Code 화면의 `Extensions: Install from VSIX...`를 사용하면 해당 CLI 명령을 거치지 않고 설치할 수 있습니다. [VS Code 이슈](https://github.com/microsoft/vscode/issues/326998)

Windows PowerShell에서 CLI 설치를 계속 사용하려면 다음 명령을 실행합니다. 설치 중 `DEP0169`만 제외하고, 완료되면 기존 `NODE_OPTIONS` 값을 복원합니다. 다른 경고와 설치 오류는 계속 표시됩니다. [Node.js 옵션 문서](https://nodejs.org/api/cli.html#--disable-warningcode-or-type)

```powershell
$previousNodeOptions = $env:NODE_OPTIONS
try {
    $env:NODE_OPTIONS = ($previousNodeOptions + ' --disable-warning=DEP0169').Trim()
    code --install-extension .\claude-cache-sessions-0.2.1.vsix
} finally {
    $env:NODE_OPTIONS = $previousNodeOptions
}
```

## 사용

키보드로 실행하려면 `Ctrl+Shift+P`에서 **Claude Code: New Cache Session**을 선택합니다. 명령 팔레트에서 아래 명령으로 원하는 시간을 바로 선택할 수도 있습니다.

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
