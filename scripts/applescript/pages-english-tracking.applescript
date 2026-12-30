use AppleScript version "2.4"
use framework "Foundation"
use scripting additions

(*
	Pages 영문 자간 매크로

	이 Mac의 Pages는 AppleScript로 자간(tracking)을 직접 넣지 못합니다.
	그래서 텍스트를 선택한 뒤, 오른쪽 포맷 패널의 자간 칸을 조작합니다.

	반드시 스크립트 편집기에서 실행하세요. Cursor나 터미널에서 돌리면
	권한이 다른 앱에 묶여 실패하기 쉽습니다.
*)

property defaultTracking : "100"

on run
	if not my pagesIsRunning() then
		display alert "Pages가 열려 있지 않습니다." message "문서를 연 다음 다시 실행하세요." as critical
		return
	end if
	
	tell application "Pages"
		if (count of documents) is 0 then
			display alert "열린 Pages 문서가 없습니다." as critical
			return
		end if
		set docName to name of front document
	end tell
	
	set hostApp to my hostAppName()
	set perm to my permissionReport(hostApp)
	if not (sysOK of perm) or not (pagesOK of perm) then
		my showPermissionHelp(hostApp, detail of perm)
		return
	end if
	
	set modeResult to display dialog "문서 «" & docName & "»" & return & return & "• 현재 선택: Pages에서 영문을 드래그한 뒤 이쪽을 쓰세요. 제일 확실합니다." & return & "• 문서 전체: 영문 구간을 찾아 하나씩 적용합니다." buttons {"취소", "문서 전체", "현재 선택"} default button "현재 선택" cancel button "취소" with title "영문 자간"
	set chosenMode to button returned of modeResult
	
	set trackingValue to my parseTracking(defaultTracking)
	
	tell application "Pages" to activate
	delay 0.2
	
	if not (uiOK of perm) then
		my showPermissionHelp(hostApp, detail of perm)
		return
	end if
	
	try
		if chosenMode is "현재 선택" then
			my applyToCurrentSelection(trackingValue)
			display notification "선택한 텍스트에 문자 간격 100%를 적용했습니다." with title "Pages 영문 자간"
		else
			set rangeCount to my applyTrackingToFrontDocument(trackingValue)
			display notification (rangeCount as text) & "개 영문 구간에 문자 간격 100%를 적용했습니다." with title "Pages 영문 자간"
		end if
	on error errMsg
		my showApplyHelp(hostApp, errMsg)
	end try
end run

on applyToCurrentSelection(trackingValue)
	my revealSpacingControls()
	my setSpacingField(trackingValue)
end applyToCurrentSelection

on applyTrackingToFrontDocument(trackingValue)
	tell application "Pages"
		activate
		set docRef to front document
		set jobs to {}
		
		if document body of docRef then
			set bodySource to body text of docRef as text
			set end of jobs to {jobKind:"body", jobIndex:0, jobText:bodySource}
		end if
		
		set boxCount to count of text items of docRef
		repeat with i from 1 to boxCount
			try
				set boxSource to object text of text item i of docRef as text
				if boxSource is not "" then set end of jobs to {jobKind:"box", jobIndex:i, jobText:boxSource}
			end try
		end repeat
		
		set shapeCount to count of shapes of docRef
		repeat with i from 1 to shapeCount
			try
				set shapeSource to object text of shape i of docRef as text
				if shapeSource is not "" then set end of jobs to {jobKind:"shape", jobIndex:i, jobText:shapeSource}
			end try
		end repeat
	end tell
	
	if jobs is {} then error "이 문서에서 수정할 텍스트를 찾지 못했습니다."
	
	set totalRanges to 0
	repeat with aJob in jobs
		set latinRuns to my latinRanges(jobText of aJob)
		set totalRanges to totalRanges + (count of latinRuns)
		repeat with aRun in latinRuns
			set a to startIdx of (contents of aRun)
			set b to endIdx of (contents of aRun)
			set chunk to text a thru b of (jobText of aJob)
			my selectEnglishChunk(contents of aJob, a, b, chunk)
			my revealSpacingControls()
			my setSpacingField(trackingValue)
		end repeat
	end repeat
	return totalRanges
end applyTrackingToFrontDocument

on selectEnglishChunk(aJob, a, b, chunk)
	set selectedOK to false
	tell application "Pages"
		activate
		tell front document
			try
				if jobKind of aJob is "body" then
					select characters a thru b of body text
				else if jobKind of aJob is "box" then
					select characters a thru b of object text of text item (jobIndex of aJob)
				else
					select characters a thru b of object text of shape (jobIndex of aJob)
				end if
				set selectedOK to true
			end try
		end tell
	end tell
	if not selectedOK then my findAndSelect(chunk)
end selectEnglishChunk

on findAndSelect(chunk)
	set the clipboard to chunk
	tell application "Pages" to activate
	delay 0.1
	tell application "System Events"
		tell process "Pages"
			keystroke "f" using command down
			delay 0.25
			keystroke "v" using command down
			delay 0.1
			keystroke return
			delay 0.15
			key code 53 -- esc, 찾기 창 닫기
		end tell
	end tell
end findAndSelect

on revealSpacingControls()
	tell application "Pages" to activate
	delay 0.05
	tell application "System Events"
		tell process "Pages"
			set frontmost to true
		end tell
	end tell
	
	if my uiHasSpacingLabel() then return
	
	my clickMenu({"보기", "검사기", "포맷"})
	my clickMenu({"View", "Inspector", "Format"})
	my clickMenu({"보기", "포맷 보기"})
	my clickMenu({"View", "Show Format"})
	delay 0.2
	
	my clickNamed({"텍스트", "Text"})
	delay 0.08
	my clickNamed({"스타일", "Style"})
	delay 0.08
	
	if my uiHasSpacingLabel() then return
	
	my clickNamed({"추가 텍스트 옵션", "고급 옵션", "추가 옵션", "More Text Options", "Advanced Options", "Text Options", "Format"})
	delay 0.2
end revealSpacingControls

on setSpacingField(trackingValue)
	set valueText to my formatNumber(trackingValue)
	tell application "System Events"
		tell process "Pages"
			if (count of windows) is 0 then error "Pages 창을 찾지 못했습니다."
			set theWindow to front window
			set targetField to my locateSpacingField(theWindow)
			if targetField is missing value then error "문자 간격 입력칸을 찾지 못했습니다. Pages에서 포맷(오른쪽) > 텍스트 > 스타일을 연 다음, 글꼴 옆 ••• 에서 문자 간격이 보이게 하세요."
			set focused of targetField to true
			set value of targetField to valueText
			try
				perform action "AXConfirm" of targetField
			end try
			keystroke return
		end tell
	end tell
end setSpacingField

on locateSpacingField(theWindow)
	tell application "System Events"
		tell process "Pages"
			set uiElems to entire contents of theWindow
			repeat with e in uiElems
				try
					if role of e is "AXTextField" then
						set fieldName to my elementLabel(e)
						if my isSpacingLabel(fieldName) then
							return contents of e
						end if
					end if
				end try
			end repeat
			
			set seenLabel to false
			repeat with e in uiElems
				set labelText to my elementLabel(e)
				if my isSpacingLabel(labelText) then
					set seenLabel to true
				else if seenLabel then
					try
						if role of e is "AXTextField" then return contents of e
					end try
					try
						if role of e is "AXIncrementor" then
							set innerFields to text fields of e
							if (count of innerFields) > 0 then return item 1 of innerFields
						end if
					end try
				end if
			end repeat
		end tell
	end tell
	return missing value
end locateSpacingField

on uiHasSpacingLabel()
	tell application "System Events"
		tell process "Pages"
			try
				set uiElems to entire contents of front window
				repeat with e in uiElems
					set labelText to my elementLabel(e)
					if my isSpacingLabel(labelText) then return true
				end repeat
			end try
		end tell
	end tell
	return false
end uiHasSpacingLabel

on permissionReport(hostApp)
	set pagesOK to false
	set sysOK to false
	set uiOK to false
	set notes to {}
	
	try
		tell application "Pages" to set docCount to (count of documents)
		set pagesOK to true
	on error errMsg
		set end of notes to "Pages 제어 실패: " & errMsg
	end try
	
	try
		tell application "System Events" to set procName to name of process "Pages"
		set sysOK to true
	on error errMsg
		set end of notes to "System Events 제어 실패: " & errMsg
	end try
	
	if sysOK then
		try
			tell application "System Events"
				tell process "Pages"
					set winCount to count of windows
				end tell
			end tell
			set uiOK to true
		on error errMsg
			set end of notes to "손쉬운 사용 실패: " & errMsg
		end try
	end if
	
	if (count of notes) is 0 then
		set detailText to hostApp & " 권한은 통과했습니다."
	else
		set detailText to my joinLines(notes)
	end if
	return {pagesOK:pagesOK, sysOK:sysOK, uiOK:uiOK, detail:detailText}
end permissionReport

on showPermissionHelp(hostApp, detailText)
	set msg to hostApp & "에 Pages를 조작할 권한이 없습니다." & return & return & detailText & return & return & "1) 손쉬운 사용에 「" & hostApp & "」를 켜세요" & return & "2) 자동화에서 「" & hostApp & " → Pages」, 「" & hostApp & " → System Events」를 켜세요" & return & "3) 거부한 적이 있으면 목록에서 끈 다음 다시 켜세요" & return & "4) 스크립트 편집기를 완전히 종료한 뒤 이 파일을 다시 실행하세요"
	set btn to button returned of (display alert "권한이 필요합니다" message msg buttons {"자동화 열기", "손쉬운 사용 열기", "닫기"} default button "손쉬운 사용 열기")
	if btn is "손쉬운 사용 열기" then
		my openSettings("Privacy_Accessibility")
	else if btn is "자동화 열기" then
		my openSettings("Privacy_Automation")
	end if
end showPermissionHelp

on showApplyHelp(hostApp, errMsg)
	set msg to errMsg & return & return & "이렇게 하면 됩니다." & return & "1) 스크립트 편집기에서만 실행" & return & "2) 손쉬운 사용에 「" & hostApp & "」 추가" & return & "3) Pages 오른쪽에서 포맷 > 텍스트 > 스타일 열기" & return & "4) 글꼴 옆 ••• 을 눌러 문자 간격이 보이게 하기" & return & "5) 영문을 드래그한 뒤, 이 스크립트에서 「현재 선택」"
	set btn to button returned of (display alert "문자 간격을 넣지 못했습니다" message msg buttons {"손쉬운 사용 열기", "닫기"} default button "손쉬운 사용 열기")
	if btn is "손쉬운 사용 열기" then my openSettings("Privacy_Accessibility")
end showApplyHelp

on openSettings(paneId)
	set urls to {"x-apple.systempreferences:com.apple.settings.PrivacySecurity.extension?" & paneId, "x-apple.systempreferences:com.apple.preference.security?" & paneId}
	repeat with u in urls
		try
			do shell script "open " & quoted form of u
			return
		end try
	end repeat
end openSettings

on latinRanges(sourceText)
	set nsText to current application's NSString's stringWithString:sourceText
	set pattern to "\\p{Latin}+(?:['’\\-]\\p{Latin}+)*"
	set regex to current application's NSRegularExpression's regularExpressionWithPattern:pattern options:0 |error|:(missing value)
	set matches to regex's matchesInString:nsText options:0 range:{location:0, |length|:nsText's |length|()}
	set runs to {}
	repeat with aMatch in matches
		set matchRange to aMatch's |range|()
		set loc to location of matchRange
		set len to |length| of matchRange
		if len > 0 then
			set end of runs to {startIdx:(loc + 1), endIdx:(loc + len)}
		end if
	end repeat
	return runs
end latinRanges

on parseTracking(rawText)
	set trimmed to current application's NSString's stringWithString:rawText
	set trimmed to trimmed's stringByReplacingOccurrencesOfString:"%" withString:""
	set trimmed to trimmed's stringByTrimmingCharactersInSet:(current application's NSCharacterSet's whitespaceAndNewlineCharacterSet())
	set asText to trimmed as text
	if asText is "" then error "자간 값이 비어 있습니다."
	try
		return asText as number
	on error
		error "문자 간격 값은 숫자여야 합니다. 예: 100"
	end try
end parseTracking

on pagesIsRunning()
	return (application "Pages" is running)
end pagesIsRunning

on hostAppName()
	try
		tell current application to return its name
	end try
	return "스크립트 편집기"
end hostAppName

on isSpacingLabel(labelText)
	if labelText is "" then return false
	if labelText is "문자 간격" then return true
	if labelText is "자간" then return true
	if labelText contains "문자 간격" then return true
	if labelText contains "자간" then return true
	if labelText contains "Character Spacing" then return true
	if labelText contains "Character spacing" then return true
	return false
end isSpacingLabel

on elementLabel(uiElem)
	set labelText to ""
	tell application "System Events"
		try
			set labelText to value of uiElem as text
		end try
		try
			if labelText is "" then set labelText to name of uiElem as text
		end try
		try
			if labelText is "" then set labelText to description of uiElem as text
		end try
	end tell
	return labelText
end elementLabel

on clickMenu(menuPath)
	if (count of menuPath) < 2 then return false
	tell application "System Events"
		tell process "Pages"
			try
				set theMenu to menu 1 of menu bar item (item 1 of menuPath) of menu bar 1
				if (count of menuPath) is 2 then
					click menu item (item 2 of menuPath) of theMenu
				else
					click menu item (item 3 of menuPath) of menu 1 of menu item (item 2 of menuPath) of theMenu
				end if
				return true
			end try
		end tell
	end tell
	return false
end clickMenu

on clickNamed(namesToClick)
	tell application "System Events"
		tell process "Pages"
			try
				set uiElems to entire contents of front window
				repeat with e in uiElems
					if namesToClick contains (my elementLabel(e)) then
						try
							click e
							return true
						end try
					end if
				end repeat
			end try
		end tell
	end tell
	return false
end clickNamed

on formatNumber(n)
	set nsNum to current application's NSNumber's numberWithDouble:n
	set fmt to current application's NSNumberFormatter's new()
	fmt's setMinimumFractionDigits:0
	fmt's setMaximumFractionDigits:2
	fmt's setDecimalSeparator:"."
	return (fmt's stringFromNumber:nsNum) as text
end formatNumber

on joinLines(theList)
	set outText to ""
	repeat with i from 1 to count of theList
		if i > 1 then set outText to outText & return
		set outText to outText & (item i of theList)
	end repeat
	return outText
end joinLines
