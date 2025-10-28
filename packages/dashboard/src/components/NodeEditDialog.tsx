/**
 * NodeEditDialog - Node Editing Dialog Component
 *
 * Allows editing of workflow nodes:
 * - Agent configuration (agentId, parameters)
 * - Issue configuration (issue number, title)
 * - Dependencies (upstream/downstream nodes)
 *
 * Used in Phase 2.3 of workflow editor implementation
 */

import { useState, useEffect, useMemo } from 'react';
import type { GraphNode } from '../types';

export interface NodeEditDialogProps {
  node: GraphNode | null;
  allNodes: GraphNode[];
  edges: Array<{ source: string; target: string }>;
  onSave: (updatedNode: GraphNode) => void;
  onClose: () => void;
}

export function NodeEditDialog({
  node,
  allNodes,
  edges,
  onSave,
  onClose,
}: NodeEditDialogProps) {
  // Form state
  const [editedData, setEditedData] = useState<any>({});
  const [selectedDependencies, setSelectedDependencies] = useState<string[]>([]);

  // Initialize form data when node changes
  useEffect(() => {
    if (!node) return;

    setEditedData({ ...node.data });

    // Find current dependencies (upstream nodes)
    const dependencies = edges
      .filter((edge) => edge.target === node.id)
      .map((edge) => edge.source);
    setSelectedDependencies(dependencies);
  }, [node, edges]);

  // Get available nodes for dependencies (exclude self)
  const availableNodes = useMemo(() => {
    if (!node) return [];
    return allNodes.filter((n) => n.id !== node.id);
  }, [node, allNodes]);

  // Get upstream/downstream node info
  const upstreamNodes = useMemo(() => {
    if (!node) return [];
    const upstreamIds = edges
      .filter((edge) => edge.target === node.id)
      .map((edge) => edge.source);
    return allNodes.filter((n) => upstreamIds.includes(n.id));
  }, [node, edges, allNodes]);

  const downstreamNodes = useMemo(() => {
    if (!node) return [];
    const downstreamIds = edges
      .filter((edge) => edge.source === node.id)
      .map((edge) => edge.target);
    return allNodes.filter((n) => downstreamIds.includes(n.id));
  }, [node, edges, allNodes]);

  if (!node) return null;

  const handleSave = () => {
    const updatedNode: GraphNode = {
      ...node,
      data: editedData,
    };
    onSave(updatedNode);
    onClose();
  };

  const handleInputChange = (field: string, value: any) => {
    setEditedData((prev: any) => ({
      ...prev,
      [field]: value,
    }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-white shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl">
              {node.type === 'agent' ? '🤖' : node.type === 'issue' ? '📋' : '⚙️'}
            </span>
            <div>
              <h2 className="text-xl font-bold text-white">
                {node.type === 'agent' ? 'Agent設定' : node.type === 'issue' ? 'Issue設定' : 'ノード設定'}
              </h2>
              <p className="text-sm text-indigo-100">ID: {node.id}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-white transition hover:bg-white/20"
            title="閉じる"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="space-y-6 p-6">
          {/* Agent Configuration */}
          {node.type === 'agent' && (
            <section>
              <h3 className="mb-3 text-lg font-semibold text-gray-900">Agent詳細設定</h3>
              <div className="space-y-4">
                {/* Agent ID */}
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Agent ID <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={editedData.agentId || ''}
                    onChange={(e) => handleInputChange('agentId', e.target.value)}
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:outline-none focus:ring-indigo-500"
                  >
                    <option value="">選択してください</option>
                    <option value="coordinator">CoordinatorAgent</option>
                    <option value="codegen">CodeGenAgent</option>
                    <option value="review">ReviewAgent</option>
                    <option value="issue">IssueAgent</option>
                    <option value="pr">PRAgent</option>
                    <option value="deployment">DeploymentAgent</option>
                    <option value="test">TestAgent</option>
                    <option value="uiux">UIUXAgent</option>
                  </select>
                </div>

                {/* Agent Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Agent名
                  </label>
                  <input
                    type="text"
                    value={editedData.name || ''}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    placeholder="例: Code Generator"
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:outline-none focus:ring-indigo-500"
                  />
                </div>

                {/* Parameters (JSON) */}
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    パラメータ（JSON）
                  </label>
                  <textarea
                    value={
                      typeof editedData.parameters === 'string'
                        ? editedData.parameters
                        : JSON.stringify(editedData.parameters || {}, null, 2)
                    }
                    onChange={(e) => {
                      try {
                        const parsed = JSON.parse(e.target.value);
                        handleInputChange('parameters', parsed);
                      } catch {
                        // Invalid JSON, keep as string for now
                        handleInputChange('parameters', e.target.value);
                      }
                    }}
                    rows={4}
                    placeholder='{"model": "claude-sonnet-4", "temperature": 1.0}'
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 font-mono text-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    JSON形式でAgent固有のパラメータを設定
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* Issue Configuration */}
          {node.type === 'issue' && (
            <section>
              <h3 className="mb-3 text-lg font-semibold text-gray-900">Issue設定</h3>
              <div className="space-y-4">
                {/* Issue Number */}
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Issue番号 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={editedData.number || ''}
                    onChange={(e) => handleInputChange('number', parseInt(e.target.value))}
                    placeholder="例: 176"
                    min="1"
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:outline-none focus:ring-indigo-500"
                  />
                </div>

                {/* Issue Title */}
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    タイトル
                  </label>
                  <input
                    type="text"
                    value={editedData.title || ''}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    placeholder="例: ワークフローエディタ実装"
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:outline-none focus:ring-indigo-500"
                  />
                </div>

                {/* Repository */}
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    リポジトリ
                  </label>
                  <input
                    type="text"
                    value={editedData.repository || ''}
                    onChange={(e) => handleInputChange('repository', e.target.value)}
                    placeholder="例: ShunsukeHayashi/Miyabi"
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:outline-none focus:ring-indigo-500"
                  />
                </div>
              </div>
            </section>
          )}

          {/* Dependencies */}
          <section>
            <h3 className="mb-3 text-lg font-semibold text-gray-900">依存関係</h3>

            {/* Upstream (Dependencies) */}
            <div className="mb-4">
              <h4 className="mb-2 text-sm font-medium text-gray-700">
                🔼 上流ノード（このノードが依存するノード）
              </h4>
              {upstreamNodes.length > 0 ? (
                <div className="space-y-2">
                  {upstreamNodes.map((upNode) => (
                    <div
                      key={upNode.id}
                      className="flex items-center gap-2 rounded border border-gray-200 bg-gray-50 px-3 py-2"
                    >
                      <span className="text-lg">
                        {upNode.type === 'agent' ? '🤖' : upNode.type === 'issue' ? '📋' : '⚙️'}
                      </span>
                      <span className="flex-1 text-sm font-medium text-gray-900">
                        {(upNode.data as any).name || (upNode.data as any).agentId || upNode.id}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">依存する上流ノードはありません</p>
              )}
            </div>

            {/* Downstream (Dependents) */}
            <div>
              <h4 className="mb-2 text-sm font-medium text-gray-700">
                🔽 下流ノード（このノードに依存するノード）
              </h4>
              {downstreamNodes.length > 0 ? (
                <div className="space-y-2">
                  {downstreamNodes.map((downNode) => (
                    <div
                      key={downNode.id}
                      className="flex items-center gap-2 rounded border border-gray-200 bg-gray-50 px-3 py-2"
                    >
                      <span className="text-lg">
                        {downNode.type === 'agent' ? '🤖' : downNode.type === 'issue' ? '📋' : '⚙️'}
                      </span>
                      <span className="flex-1 text-sm font-medium text-gray-900">
                        {(downNode.data as any).name || (downNode.data as any).agentId || downNode.id}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">依存する下流ノードはありません</p>
              )}
            </div>

            <p className="mt-3 text-xs text-gray-500">
              💡 ヒント: エッジをドラッグして依存関係を追加・削除できます
            </p>
          </section>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 flex items-center justify-end gap-3 border-t border-gray-200 bg-gray-50 px-6 py-4">
          <button
            onClick={onClose}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
          >
            キャンセル
          </button>
          <button
            onClick={handleSave}
            className="rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2 text-sm font-medium text-white shadow transition hover:from-indigo-700 hover:to-purple-700"
          >
            💾 保存
          </button>
        </div>
      </div>
    </div>
  );
}
