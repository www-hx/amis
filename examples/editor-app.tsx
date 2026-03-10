import React from 'react';
import {createRoot} from 'react-dom/client';
import {Editor, ShortcutKey, setThemeConfig} from 'amis-editor';
import {ToastComponent, AlertComponent, toast, ContextMenu} from 'amis';
import {cxdData} from 'amis-theme-editor-helper';
import 'amis-ui/lib/locale/zh-CN';

setThemeConfig(cxdData);

const STORAGE_KEY = 'amis_pages';
const THEME = 'cxd';

function getPageId(): number | null {
  const id = new URLSearchParams(window.location.search).get('id');
  return id ? parseInt(id, 10) : null;
}

function loadPageSchema(pageId: number) {
  try {
    const pages = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    const page = pages.find((p: any) => p.id === pageId);
    if (!page) return null;
    return {page, schema: JSON.parse(page.schema)};
  } catch {
    return null;
  }
}

function savePageSchema(pageId: number, schema: any) {
  try {
    const pages = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    const idx = pages.findIndex((p: any) => p.id === pageId);
    if (idx === -1) return false;
    pages[idx].schema = JSON.stringify(schema, null, 2);
    pages[idx].updatedAt = new Date().toISOString();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(pages));
    return true;
  } catch {
    return false;
  }
}

class PageEditor extends React.Component<any, any> {
  pageId: number | null;

  constructor(props: any) {
    super(props);
    this.pageId = getPageId();
    const data = this.pageId ? loadPageSchema(this.pageId) : null;
    this.state = {
      schema: data?.schema || {type: 'page', title: '空页面', body: ''},
      pageTitle: data?.page?.title || '未知页面',
      preview: false,
      isMobile: false,
      saved: true
    };
    this.handleChange = this.handleChange.bind(this);
    this.handleSave = this.handleSave.bind(this);
  }

  componentDidMount() {
    window.addEventListener('keydown', (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault();
        this.handleSave();
      }
    });
  }

  handleChange(value: any) {
    this.setState({schema: value, saved: false});
  }

  handleSave() {
    if (!this.pageId) return;
    if (savePageSchema(this.pageId, this.state.schema)) {
      toast.success('保存成功！回到页面管理器点刷新即可查看');
      this.setState({saved: true});
    } else {
      toast.error('保存失败');
    }
  }

  render() {
    const {schema, pageTitle, preview, isMobile, saved} = this.state;

    if (!this.pageId) {
      return <div style={{padding: 60, textAlign: 'center', fontSize: 18}}>
        <p>缺少页面参数，请从页面管理器打开</p>
      </div>;
    }

    return (
      <div style={{height: '100vh', display: 'flex', flexDirection: 'column'}}>
        <div id="headerBar" style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 16px', height: 48, background: '#20232a', color: '#fff',
          flexShrink: 0, zIndex: 100, position: 'relative'
        }}>
          <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
            <a href="http://127.0.0.1:9999/page-manager.html" target="_blank"
              style={{color: '#fff', textDecoration: 'none', fontSize: 13}}>
              <i className="fa fa-arrow-left" /> 页面管理
            </a>
            <span style={{opacity: 0.3}}>|</span>
            <b style={{fontSize: 14}}>{pageTitle}</b>
            {!saved && <span style={{color: '#faad14', fontSize: 12}}>● 未保存</span>}
          </div>
          <div style={{display: 'flex', alignItems: 'center', gap: 6}}>
            <ShortcutKey />
            <button onClick={() => this.setState({isMobile: !isMobile})} style={{
              background: isMobile ? '#1890ff' : 'rgba(255,255,255,0.15)', border: 'none',
              color: '#fff', padding: '5px 10px', borderRadius: 4, cursor: 'pointer', fontSize: 12
            }}>{isMobile ? '移动端' : 'PC端'}</button>
            <button onClick={() => this.setState({preview: !preview})} style={{
              background: preview ? '#52c41a' : 'rgba(255,255,255,0.15)', border: 'none',
              color: '#fff', padding: '5px 10px', borderRadius: 4, cursor: 'pointer', fontSize: 12
            }}>{preview ? '编辑' : '预览'}</button>
            <button onClick={this.handleSave} style={{
              background: '#1890ff', border: 'none', color: '#fff',
              padding: '5px 14px', borderRadius: 4, cursor: 'pointer', fontSize: 12, fontWeight: 'bold'
            }}>保存 (⌘S)</button>
          </div>
        </div>
        <div style={{flex: 1, overflow: 'hidden', position: 'relative'}}>
          <Editor
            preview={preview}
            isMobile={isMobile}
            value={schema}
            onChange={this.handleChange}
            onPreview={() => this.setState({preview: !this.state.preview})}
            onSave={this.handleSave}
            className="is-fixed"
            theme={THEME}
            showCustomRenderersPanel={true}
            actionOptions={{showOldEntry: false}}
          />
        </div>
        <ToastComponent theme={THEME} />
        <AlertComponent theme={THEME} />
        <ContextMenu theme={THEME} />
      </div>
    );
  }
}

createRoot(document.getElementById('root')!).render(<PageEditor />);
