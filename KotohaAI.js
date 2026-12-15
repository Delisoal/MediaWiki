//Provided by 利用者:いんくすぽっと

/* =====================================================================
   Kotoha AIチャット（MediaWiki:Common.js 貼り付け用）
   ・ログイン中の利用者ごとに 利用者:<名前>/AIチャット へ Q:/A: を追記
   ・質問すると2秒おきに返事を確認し、来たら表示する
   ・×で1往復、ヘッダーの「履歴削除」で全部を消せる
   ・本人がNEARパネル（統合版）を使っている場合は二重にならないよう何もしない
   ===================================================================== */
( function () {
	'use strict';
	if ( window.__kcChatLoaded ) { return; }
	window.__kcChatLoaded = true;

	mw.loader.using( [ 'mediawiki.util' ], function () {
		if ( document.getElementById( 'near-wrap' ) ) { return; }
		var user = mw.config.get( 'wgUserName' );
		if ( !user ) { return; }
		if ( document.readyState === 'loading' ) {
			document.addEventListener( 'DOMContentLoaded', init );
		} else {
			init();
		}

		var PAGE = '利用者:' + user + '/AIチャット';
		var EMPTY = '（未回答）';
		var CAT = '[[カテゴリ:AIチャット]]';
		var timer = null;
		var panel, log, input, sendBtn, statusEl;

		function init() {
			var css = document.createElement( 'style' );
			css.textContent = [
				'#kc-launch{position:fixed;left:18px;bottom:18px;z-index:9998;height:40px;padding:0 14px 0 10px;border:0;border-radius:999px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;background:linear-gradient(135deg,#A8E61E,#FFD400,#FF2E9A,#29C4F0);color:#fff;font:700 12px/1 sans-serif;letter-spacing:.04em;box-shadow:0 4px 14px rgba(0,0,0,.25);transition:transform .12s}',
				'#kc-launch:hover{transform:translateY(-2px)}',
				'#kc-launch svg{display:block;width:18px;height:18px}',
				'#kc-panel{position:fixed;left:18px;bottom:70px;z-index:9998;width:390px;max-width:calc(100vw - 24px);height:560px;max-height:calc(100vh - 100px);background:#fff;border-radius:14px;box-shadow:0 10px 34px rgba(0,0,0,.28);overflow:hidden;display:none;flex-direction:column;font:400 13px/1.6 "Zen Maru Gothic","MS PGothic",sans-serif;color:#202122}',
				'#kc-panel.open{display:flex}',
				'#kc-head{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 12px;background:linear-gradient(135deg,#A8E61E,#FFD400,#FF2E9A,#29C4F0);color:#fff;font:700 13px sans-serif}',
				'#kc-head .kc-h{display:flex;align-items:center;gap:6px}',
				'#kc-head button{border:0;background:rgba(255,255,255,.28);color:#fff;border-radius:6px;cursor:pointer;font:700 11px sans-serif;padding:4px 8px}',
				'#kc-close{width:26px;height:26px;padding:0!important;font-size:14px!important}',
				'#kc-log{flex:1 1 auto;min-height:0;overflow-y:auto;padding:10px;background:#f7f7f9}',
				'.kc-row{display:flex;margin:6px 0}',
				'.kc-row.kc-me{justify-content:flex-end}',
				'.kc-bub{max-width:82%;padding:8px 11px;border-radius:12px;white-space:pre-wrap;word-break:break-word}',
				'.kc-me .kc-bub{background:#DCEBFF;border-bottom-right-radius:4px}',
				'.kc-ai .kc-bub{background:#fff;border:1px solid #e3e3e6;border-bottom-left-radius:4px}',
				'.kc-del{border:0;background:transparent;color:#999;cursor:pointer;font:700 14px sans-serif;padding:0 6px;align-self:center}',
				'.kc-del:hover{color:#d33}',
				'#kc-status{font:400 11px/1.4 sans-serif;color:#777;padding:2px 12px;min-height:16px}',
				'#kc-foot{display:flex;gap:6px;padding:8px 10px;border-top:1px solid #e3e3e6;background:#fff}',
				'#kc-in{flex:1;height:54px;resize:none;border:1px solid #d8d8de;border-radius:8px;padding:6px 8px;font:inherit;outline:none}',
				'#kc-in:focus{border-color:#29C4F0}',
				'#kc-send{border:0;border-radius:8px;padding:0 16px;background:linear-gradient(135deg,#A8E61E,#FFD400,#FF2E9A,#29C4F0);color:#fff;font:700 13px sans-serif;cursor:pointer}',
				'#kc-send[disabled]{opacity:.45;cursor:default}'
			].join( '\n' );
			document.head.appendChild( css );

			var wrap = document.createElement( 'div' );
			wrap.innerHTML =
				'<button id="kc-launch" type="button" title="Kotoha AIチャット">' +
					'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 3h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4V5a2 2 0 0 1 2-2z"/></svg>' +
					'<span>AI</span></button>' +
				'<div id="kc-panel">' +
					'<div id="kc-head"><span class="kc-h">Kotoha AIチャット</span>' +
						'<span style="display:flex;gap:6px"><button id="kc-clear" type="button" title="履歴をすべて削除">履歴削除</button>' +
						'<button id="kc-close" type="button" title="閉じる">×</button></span></div>' +
					'<div id="kc-log"></div>' +
					'<div id="kc-status"></div>' +
					'<div id="kc-foot"><textarea id="kc-in" placeholder="質問を書く（Ctrl+Enterで送信）"></textarea>' +
						'<button id="kc-send" type="button">送信</button></div>' +
				'</div>';
			document.body.appendChild( wrap );

			panel = document.getElementById( 'kc-panel' );
			log = document.getElementById( 'kc-log' );
			input = document.getElementById( 'kc-in' );
			sendBtn = document.getElementById( 'kc-send' );
			statusEl = document.getElementById( 'kc-status' );

			var open = false;
			function toggle() {
				open = !open;
				panel.classList.toggle( 'open', open );
				if ( open ) { load(); setTimeout( function () { input.focus(); }, 60 ); }
			}
			document.getElementById( 'kc-launch' ).onclick = toggle;
			document.getElementById( 'kc-close' ).onclick = toggle;
			document.getElementById( 'kc-clear' ).onclick = clearAll;
			sendBtn.onclick = send;
			input.addEventListener( 'keydown', function ( e ) {
				if ( e.key === 'Enter' && ( e.ctrlKey || e.metaKey ) ) { e.preventDefault(); send(); }
			} );
		}

		function status( t ) { if ( statusEl ) { statusEl.textContent = t || ''; } }

		function parse( text ) {
			var out = [], cur = null;
			text.split( '\n' ).forEach( function ( raw ) {
				var line = raw.trim();
				var h = line.match( /^==\s*([0-9A-Za-z_-]+)\s*==$/ );
				if ( h ) { if ( cur ) { out.push( cur ); } cur = { id: h[ 1 ], q: '', a: '', inA: false }; return; }
				if ( !cur ) { return; }
				if ( line.indexOf( 'Q:' ) === 0 ) { cur.q = line.slice( 2 ).trim(); cur.inA = false; }
				else if ( line.indexOf( 'A:' ) === 0 ) { cur.a = line.slice( 2 ).trim(); cur.inA = true; }
				else if ( cur.inA && line ) { cur.a += '\n' + line; }
			} );
			if ( cur ) { out.push( cur ); }
			return out;
		}

		function getPage() {
			var url = mw.util.wikiScript( 'api' ) + '?action=query&prop=revisions&rvprop=content|timestamp&rvslots=main&titles=' +
				encodeURIComponent( PAGE ) + '&format=json&formatversion=2';
			return fetch( url, { credentials: 'same-origin' } ).then( function ( r ) { return r.json(); } ).then( function ( j ) {
				var pg = j.query.pages[ 0 ], rev = pg.revisions && pg.revisions[ 0 ];
				return {
					text: ( rev && rev.slots && rev.slots.main && rev.slots.main.content ) || '',
					ts: ( rev && rev.timestamp ) || ''
				};
			} );
		}

		function postEdit( text, summary, basets ) {
			return fetch( mw.util.wikiScript( 'api' ) + '?action=query&meta=tokens&format=json', { credentials: 'same-origin' } )
				.then( function ( r ) { return r.json(); } )
				.then( function ( j ) {
					var body = new URLSearchParams( {
						action: 'edit', title: PAGE, text: text, summary: summary,
						token: j.query.tokens.csrftoken, format: 'json'
					} );
					if ( basets ) { body.append( 'basetimestamp', basets ); }
					return fetch( mw.util.wikiScript( 'api' ), {
						method: 'POST', credentials: 'same-origin',
						headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body
					} ).then( function ( r ) { return r.json(); } );
				} );
		}

		function bubble( kind, text ) {
			var row = document.createElement( 'div' );
			row.className = 'kc-row kc-' + kind;
			var b = document.createElement( 'div' );
			b.className = 'kc-bub';
			b.textContent = text;
			row.appendChild( b );
			log.appendChild( row );
			log.scrollTop = log.scrollHeight;
			return row;
		}

		function delBtn( row, id ) {
			var d = document.createElement( 'button' );
			d.type = 'button';
			d.className = 'kc-del';
			d.textContent = '×';
			d.title = 'この履歴を削除';
			d.onclick = function () { removeTurn( id ); };
			row.appendChild( d );
		}

		function load() {
			status( '読み込み中…' );
			return getPage().then( function ( pg ) {
				log.innerHTML = '';
				var turns = parse( pg.text ).filter( function ( t ) { return t.q; } );
				if ( !turns.length ) {
					bubble( 'ai', 'こんにちは。Kotohaです。ウィキのことを聞いてください。' );
					status( '' );
					return;
				}
				turns.forEach( function ( t ) {
					var row = bubble( 'me', t.q );
					delBtn( row, t.id );
					if ( t.a && t.a !== EMPTY ) { bubble( 'ai', t.a ); }
				} );
				status( '' );
			} ).catch( function () { status( '履歴を読めませんでした。' ); } );
		}

		function waitFor( id ) {
			var tries = 0, gone = 0, t0 = Date.now();
			timer = setInterval( function () {
				tries++;
				status( '考え中… ' + Math.round( ( Date.now() - t0 ) / 1000 ) + '秒（自動で確認しています）' );
				getPage().then( function ( pg ) {
					var hit = null;
					parse( pg.text ).forEach( function ( t ) { if ( t.id === id ) { hit = t; } } );
					if ( hit && hit.a && hit.a !== EMPTY ) {
						clearInterval( timer ); timer = null;
						status( '' ); sendBtn.disabled = false;
						bubble( 'ai', hit.a );
					} else if ( !hit ) {
						gone++;
						if ( gone >= 2 ) { clearInterval( timer ); timer = null; status( '' ); sendBtn.disabled = false; }
					} else if ( tries > 150 ) {
						clearInterval( timer ); timer = null;
						status( '返事が来ないみたい。時間をおいて開き直して。' );
						sendBtn.disabled = false;
					}
				} );
			}, 2000 );
		}

		function send() {
			var q = input.value.trim();
			if ( !q || sendBtn.disabled ) { return; }
			input.value = '';
			sendBtn.disabled = true;
			status( '送信中…' );
			getPage().then( function ( pg ) {
				var id = 't' + Date.now().toString( 36 ) + Math.random().toString( 36 ).slice( 2, 5 );
				var add = '\n== ' + id + ' ==\nQ: ' + q.replace( /\s*\n\s*/g, ' ' ) + '\nA: ' + EMPTY + '\n';
				var base = pg.text.replace( /\s+$/, '' );
				if ( base.indexOf( CAT ) === -1 ) { base = ( base ? CAT + '\n' + base : CAT ); }
				return postEdit( base + '\n' + add, 'AIチャットの質問を追加', pg.ts ).then( function ( res ) {
					if ( res.error ) {
						status( '書き込みに失敗しました（' + ( res.error.code || '不明' ) + '）' );
						sendBtn.disabled = false;
						return;
					}
					var row = bubble( 'me', q );
					delBtn( row, id );
					status( '考え中…' );
					waitFor( id );
				} );
			} ).catch( function () { status( '通信に失敗しました。' ); sendBtn.disabled = false; } );
		}

		function cutSection( text, id ) {
			var re = new RegExp( '\\n?==\\s*' + id + '\\s*==\\s*\\n[\\s\\S]*?(?=\\n==\\s*[0-9A-Za-z_-]+\\s*==|$)' );
			return text.replace( re, '' ).replace( /\n{3,}/g, '\n\n' ).replace( /\s+$/, '' ) + '\n';
		}

		function afterDelete( res ) {
			if ( res && res.error ) {
				status( '削除に失敗しました（' + ( res.error.code || '不明' ) + '）' );
				return;
			}
			status( '削除しました' );
			setTimeout( function () { status( '' ); }, 1500 );
			load();
		}

		function removeTurn( id ) {
			if ( !window.confirm( 'この質問と回答を履歴から削除します。よろしいですか？' ) ) { return; }
			getPage().then( function ( pg ) {
				return postEdit( cutSection( pg.text, id ), 'AIチャットの履歴を削除', pg.ts );
			} ).then( afterDelete ).catch( function () { status( '通信に失敗しました。' ); } );
		}

		function clearAll() {
			if ( !window.confirm( '履歴をすべて削除します。よろしいですか？' ) ) { return; }
			getPage().then( function ( pg ) {
				var at = pg.text.search( /\n==\s*[0-9A-Za-z_-]+\s*==/ );
				var head = at === -1 ? pg.text : pg.text.slice( 0, at + 1 );
				return postEdit( head.replace( /\s+$/, '' ) + '\n', 'AIチャットの履歴を削除', pg.ts );
			} ).then( afterDelete ).catch( function () { status( '通信に失敗しました。' ); } );
		}
	} );
}() );
